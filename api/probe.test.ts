import assert from 'node:assert/strict'
import { test } from 'node:test'
import { authorizedUrl, probe, publicIpv4 } from './services/probe.js'

test('a lista restringe protocolo, host, caminho e credenciais', async () => {
  const allowed = new Set(['https://monitor.example.test/health'])
  assert.equal(authorizedUrl('https://monitor.example.test/health', allowed)?.hostname, 'monitor.example.test')
  for (const candidate of [
    'http://monitor.example.test/health', 'https://monitor.example.test/other',
    'https://monitor.example.test:8443/health', 'https://monitor.example.test/health?token=exemplo',
    'https://monitor.example.test/health#fragmento', 'https://visitor@monitor.example.test/health',
    'https://127.0.0.1/', 'https://[::1]/', 'https://169.254.169.254/',
  ]) assert.equal(authorizedUrl(candidate, allowed), undefined)
  assert.equal((await probe('https://outro.example.test/', allowed)).code, null)
})

test('a conexão IPv4 recusa intervalos privados, especiais e IPv6', () => {
  for (const ip of ['127.0.0.1', '0.0.0.0', '10.1.2.3', '172.16.0.1', '192.168.0.1', '169.254.169.254',
    '100.64.0.1', '192.0.2.1', '224.0.0.1', '255.255.255.255', '::ffff:127.0.0.1', '::1']) {
    assert.equal(publicIpv4(ip), false, ip)
  }
  assert.equal(publicIpv4('93.184.216.34'), true)
})
