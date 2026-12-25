import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { createPool } from 'mysql2/promise'
import { io } from 'socket.io-client'
import { databaseEnv, databaseOptions } from '../api/db-config.js'
import { monitorStore } from '../api/database/monitor.js'

test('HTTP, MySQL, incidentes e Socket.IO no ambiente local isolado', async () => {
  process.loadEnvFile('.env')
  const cfg = databaseEnv.parse(process.env)
  assert.equal(cfg.DB_PROFILE, 'local')
  assert.equal(cfg.DB_HOST, 'localhost')
  assert.equal(cfg.DB_PORT, 3313)
  assert.equal(cfg.DB_NAME, 'devops_monitor_dev')
  const origin = 'http://localhost:5179'
  const base = 'http://localhost:3006'
  const credentials = (await readFile('ACESSOS-TESTE.txt', 'utf8')).trimEnd().split(/\r?\n/)
  const pool = createPool(databaseOptions(cfg))
  const store = monitorStore(pool)
  const sessions: { token: string; cookie: string }[] = []
  const socket = io(base, { autoConnect: false, reconnection: false, transports: ['websocket'],
    timeout: 5000, extraHeaders: { Origin: origin } })
  async function send(path: string, method = 'GET', body?: unknown, token?: string, cookie?: string) {
    const headers: Record<string, string> = { Origin: origin }
    if (token) headers.Authorization = 'Bearer ' + token
    if (cookie) headers.Cookie = cookie
    if (body) headers['Content-Type'] = 'application/json'
    return fetch(base + '/api/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(6000) })
  }
  try {
    const demo = await send('demo')
    assert.equal(demo.status, 200)
    assert.equal((await demo.json()).resultado[0].services[0].nome, 'Portal do cliente')
    assert.equal((await send('monitor')).status, 401)
    for (const line of credentials) {
      const [email, senha] = line.split('\t')
      const response = await send('auth/login', 'POST', { email, senha })
      assert.equal(response.status, 200)
      const cookie = response.headers.get('set-cookie')?.split(';')[0]
      assert.ok(cookie)
      sessions.push({ token: (await response.json()).resultado[0].accessToken, cookie })
    }
    const [viewer, admin] = sessions
    const target = { nome: 'Destino de integração', url: 'https://monitor.example.test/health' }
    assert.equal((await send('servicos', 'POST', target, viewer.token)).status, 403)
    assert.equal((await send('servicos', 'POST', { ...target, url: 'https://127.0.0.1/' }, admin.token)).status, 422)
    const rejected = new Promise<void>((resolve, reject) => {
      socket.once('connect_error', () => resolve())
      socket.once('connect', () => reject(new Error('Socket aceitou uma sessão anônima')))
    })
    socket.connect()
    await rejected
    socket.disconnect()
    socket.auth = { token: admin.token }
    await new Promise<void>((resolve, reject) => {
      socket.once('connect', () => resolve())
      socket.once('connect_error', reject)
      socket.connect()
    })
    const created = await send('servicos', 'POST', target, admin.token)
    assert.ok([201, 409].includes(created.status))
    const service = (await store.services()).find(item => item.url === target.url)
    assert.ok(service)
    await store.setEnabled(service.id, true)
    await store.record(service.id, { available: true, latency: 120, code: 200 })
    await store.record(service.id, { available: false, latency: 460, code: 503 })
    await store.record(service.id, { available: false, latency: 470, code: 503 })
    const failed = await store.dashboard()
    assert.equal(failed.incidents.filter(item => item.nome === target.nome && !item.recuperadoEm).length, 1)
    await store.record(service.id, { available: true, latency: 90, code: 200 })
    const recovered = await store.dashboard()
    assert.ok(recovered.incidents.find(item => item.nome === target.nome)?.recuperadoEm)
    const changed = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Atualização em tempo real ausente')), 6000)
      socket.once('monitor:alterado', () => { clearTimeout(timer); resolve() })
    })
    const [paused] = await Promise.all([
      send('servicos/' + service.id, 'PATCH', { ativo: false }, admin.token), changed,
    ])
    assert.equal(paused.status, 200)
    assert.equal((await send('monitor', 'GET', undefined, viewer.token)).status, 200)
  } finally {
    socket.disconnect()
    try {
      await Promise.allSettled(sessions.map(session => send('auth/logout', 'POST', undefined, undefined, session.cookie)))
    } finally { await pool.end() }
  }
})
