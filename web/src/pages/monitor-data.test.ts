import assert from 'node:assert/strict'
import { test } from 'node:test'
import { metricValue, recentSamples, serviceHealth, type Service, type Snapshot } from './monitor-data.js'

test('separa indisponibilidade de pausa e espera pela primeira verificação', () => {
  const service = { id: 1, nome: 'API', ativo: 1, estado: 'indisponivel' }
  assert.equal(serviceHealth(service).tone, 'danger')
  assert.equal(serviceHealth({ ...service, ativo: 0 }).label, 'Pausado')
  assert.equal(serviceHealth({ ...service, estado: 'pendente' }).tone, 'warning')
  assert.equal(serviceHealth({ ...service, estado: 'disponivel' }).tone, 'healthy')
})

test('preserva a distinção entre medição zero e ausência de medição', () => {
  assert.equal(metricValue(null, '%'), '—')
  assert.equal(metricValue(0, '%'), '0%')
  assert.equal(metricValue('91.67', '%'), '91,67%')
})

test('mostra as últimas amostras do serviço sem misturar nomes duplicados', () => {
  const service: Service = { id: 1, nome: 'API', ativo: 1, estado: 'disponivel' }
  const snapshot: Snapshot = {
    services: [service],
    summary: { total: 0, disponibilidade: null, latencia: null },
    incidents: [],
    history: Array.from({ length: 15 }, (_, index) => ({
      nome: 'API', disponivel: 1, latenciaMs: index, horario: '2026-12-26T10:00:00Z', codigoHttp: 200,
    })),
  }
  const samples = recentSamples(service, snapshot)
  assert.equal(samples.length, 12)
  assert.equal(samples[0].latenciaMs, 3)
  assert.equal(snapshot.history.length, 15)
  snapshot.services.push({ ...service, id: 2 })
  assert.deepEqual(recentSamples(service, snapshot), [])
})
