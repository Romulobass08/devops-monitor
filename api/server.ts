import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { createPool } from 'mysql2/promise'
import { createClient } from 'redis'
import { Server } from 'socket.io'
import winston from 'winston'
import { z } from 'zod'
import { accessUser, createApp } from './app.js'
import { databaseEnv, databaseOptions } from './db-config.js'
import { diagnosticDetails } from './diagnostics.js'
import { deleteExpiredSessions, mysqlStore } from './store.js'
import { monitorStore } from './database/monitor.js'
import { authorizedUrl, probe } from './services/probe.js'

if (process.env.NODE_ENV !== 'production' && existsSync('.env')) process.loadEnvFile('.env')

const config = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3006),
  HOST: z.string().default('127.0.0.1'),
  WEB_ORIGIN: z.url(),
  APP_ORIGIN: z.url(),
  COOKIE_SECURE: z.enum(['true', 'false']).default('true'),
  JWT_SECRET: z.string().refine(value => Buffer.byteLength(value) >= 32 && !value.startsWith('<')),
  REDIS_URL: z.string().regex(/^rediss?:\/\//).optional(),
  MONITOR_ENABLED: z.enum(['true', 'false']).default('false'),
  MONITOR_ALLOWED_URLS: z.string().default(''),
}).safeParse(process.env)
const dbConfig = databaseEnv.safeParse(process.env)

if (!config.success || !dbConfig.success) {
  const issues = [...(config.error?.issues ?? []), ...(dbConfig.error?.issues ?? [])]
  process.stderr.write('Configuração inválida. Confira: ' + issues.map(issue => issue.path.join('.')).join(', ') + '\n')
  process.exit(1)
}

const env = config.data
const production = process.env.NODE_ENV === 'production'
const webOrigin = new URL(env.WEB_ORIGIN).origin
const appOrigin = new URL(env.APP_ORIGIN).origin
const allowed = new Set(env.MONITOR_ALLOWED_URLS.split(',').map(url => url.trim()).filter(Boolean))
if ([...allowed].some(url => !authorizedUrl(url, allowed)) ||
    (env.MONITOR_ENABLED === 'true' && !allowed.size) ||
    (production && env.REDIS_URL && !env.REDIS_URL.startsWith('rediss://'))) {
  throw new Error('Confira a lista HTTPS de monitoramento e o perfil TLS do Redis.')
}
if (production && (env.COOKIE_SECURE !== 'true' || dbConfig.data.DB_PROFILE !== 'tidb'
    || !dbConfig.data.DB_HOST.toLowerCase().endsWith('.tidbcloud.com')
    || env.WEB_ORIGIN !== webOrigin || env.APP_ORIGIN !== appOrigin
    || !webOrigin.startsWith('https://') || !appOrigin.startsWith('https://'))) {
  process.stderr.write('Produção exige TiDB Cloud, origens HTTPS exatas e cookies Secure.\n')
  process.exit(1)
}
let pool: ReturnType<typeof createPool>
try {
  pool = createPool({ ...databaseOptions(dbConfig.data), connectionLimit: 10, queueLimit: 30 })
} catch (error) {
  process.stderr.write(JSON.stringify({ etapa: 'mysql.configurar', ...diagnosticDetails(error) }) + '\n')
  process.exit(1)
}
const logger = winston.createLogger({
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
})
const auth = mysqlStore(pool)
const store = monitorStore(pool)
const origins = production ? [webOrigin] : [webOrigin, appOrigin]
const redis = env.REDIS_URL ? createClient({ url: env.REDIS_URL, disableOfflineQueue: true,
  socket: { connectTimeout: 2000, reconnectStrategy: retries => retries < 5 ? 1000 : false },
}) : undefined
redis?.on('error', () => logger.warn('Redis temporariamente indisponível.'))
void redis?.connect().catch(() => logger.warn('Cache desativado após falha de conexão.'))
const cacheKey = 'devops-monitor:dashboard:v1'
let revision = 0

async function dashboard() {
  const initial = revision
  if (redis?.isReady) {
    const cached = await redis.get(cacheKey).catch(() => null)
    if (cached && initial === revision) return JSON.parse(cached) as unknown
  }
  const snapshot = await store.dashboard()
  if (initial === revision && redis?.isReady) {
    await redis.set(cacheKey, JSON.stringify(snapshot), { EX: 10 }).catch(() => {})
  }
  return snapshot
}

async function changed() {
  revision += 1
  if (redis?.isReady) await redis.del(cacheKey).catch(() => {})
  for (const socket of io.sockets.sockets.values()) {
    try {
      if (await accessUser(auth, env.JWT_SECRET, socket.handshake.auth.token)) socket.emit('monitor:alterado')
      else socket.disconnect(true)
    } catch { socket.disconnect(true) }
  }
}

const app = createApp(auth, {
  secret: env.JWT_SECRET, origins, secureCookie: env.COOKIE_SECURE === 'true',
  registrationEnabled: !production,
  monitor: { store, allowed, dashboard, changed },
})
const server = createServer(app)
const io = new Server(server, { transports: ['websocket'], serveClient: false,
  allowRequest: (req, done) => done(null, origins.includes(req.headers.origin ?? '')),
})
io.use(async (socket, next) => {
  try {
    if (await accessUser(auth, env.JWT_SECRET, socket.handshake.auth.token)) return next()
  } catch { /* Erro genérico para o cliente. */ }
  next(new Error('Sessão indisponível.'))
})
io.on('connection', socket => {
  const expiry = setTimeout(() => socket.disconnect(true), 10 * 60_000)
  socket.once('disconnect', () => clearTimeout(expiry))
})

let running: Promise<void> | undefined
function checkServices() {
  if (running) return
  running = (async () => {
    const services = await store.due([...allowed])
    const results = await Promise.allSettled(services.map(async service => {
      const result = await probe(service.url, allowed)
      const recorded = await store.record(service.id, result)
      if (recorded) logger.info('Verificação registrada.', { servicoId: service.id, ...result })
      return recorded
    }))
    if (results.some(result => result.status === 'fulfilled' && result.value)) await changed()
    if (results.some(result => result.status === 'rejected')) logger.error('Falha ao registrar verificação.')
  })().catch(error => { logger.error('Falha no agendador.', diagnosticDetails(error)) })
    .finally(() => { running = undefined })
}

const checkTimer = env.MONITOR_ENABLED === 'true' ? setInterval(checkServices, 5000) : undefined
checkTimer?.unref()
server.listen(env.PORT, env.HOST, () => {
  logger.info('API disponível.', { porta: env.PORT })
  cleanSessions()
  if (checkTimer) checkServices()
})
let cleanup: Promise<void> | undefined

function cleanSessions() {
  if (cleanup) return
  cleanup = deleteExpiredSessions(pool).catch(error => {
    logger.warn('Falha ao limpar sessões expiradas.', {
      etapa: 'sessoes.limpar',
      ...diagnosticDetails(error),
    })
  }).finally(() => { cleanup = undefined })
}

const cleanupTimer = setInterval(cleanSessions, 5 * 60_000)
cleanupTimer.unref()

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    clearInterval(cleanupTimer)
    if (checkTimer) clearInterval(checkTimer)
    void io.close(async () => {
      await running
      await cleanup
      if (redis?.isOpen) redis.destroy()
      await pool.end()
    })
  })
}
