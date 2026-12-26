import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demo } from './routes/demo.js'

test('snapshot fictício mantém 30 dias, 12 serviços e incidentes ativos e recuperados', () => {
  assert.equal(demo.services.length, 12)
  assert.equal(demo.history.length, 1440)
  assert.equal(new Set(demo.history.map(item => item.horario.slice(0, 10))).size, 30)
  assert.equal(demo.incidents.length, 25)
  assert.equal(demo.incidents.filter(item => item.recuperadoEm === null).length, 2)
  assert.deepEqual(new Set(demo.services.map(item => item.estado)), new Set(['disponivel', 'indisponivel', 'degradado']))
  const latest = demo.history.slice(-48)
  assert.equal(demo.summary.total, latest.length)
  assert.equal(demo.summary.disponibilidade, Number((100 * latest.filter(item => item.disponivel).length / latest.length).toFixed(2)))
})
