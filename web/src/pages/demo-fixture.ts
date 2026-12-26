const names = ['API de pedidos', 'Portal do cliente', 'Painel financeiro', 'Serviço de entregas', 'Central de reservas',
  'Catálogo digital', 'Serviço de notificações', 'Portal de parceiros', 'API de cobrança', 'Fila de relatórios',
  'Intranet comercial', 'API de autenticação']
const hour = 3_600_000
const start = Date.UTC(2026, 10, 27)
const end = start + 30 * 24 * hour
const incidents = Array.from({ length: 25 }, (_, index) => {
  const active = index >= 23
  const from = active ? end - (index === 23 ? 9 : 4) * hour : start + (index * 30 + 2) * hour
  const until = from + (3 + index % 8) * hour

  return { id: index + 1, nome: names[index % names.length], from, until: active ? null : until,
    abertoEm: new Date(from).toISOString(), recuperadoEm: active ? null : new Date(until).toISOString() }
})

const history = Array.from({ length: 30 * 4 }, (_, sample) => names.map((nome, index) => {
  const time = start + (sample * 6 + 5) * hour + index * 60_000
  const outage = incidents.some(item => item.nome === nome && item.from <= time && (item.until === null || item.until > time))
  const slow = index === 6 && sample >= 116
  return { nome, disponivel: Number(!outage), latenciaMs: outage ? 1200 + index * 33 : slow ? 750 + sample % 63 : 55 + (sample * 31 + index * 47) % 310,
    codigoHttp: outage ? 503 : 200, horario: new Date(time).toISOString() }
})).flat()
const lastDay = history.slice(-names.length * 4)

export const demo = {
  services: names.map((nome, index) => {
    const latest = history.at(index - names.length)!
    const estado = !latest.disponivel ? 'indisponivel' : index === 6 ? 'degradado' : 'disponivel'
    return { id: index + 1, nome, estado, ativo: 1 }
  }),
  summary: {
    total: lastDay.length,
    disponibilidade: Number((lastDay.filter(sample => sample.disponivel).length * 100 / lastDay.length).toFixed(2)),
    latencia: Math.round(lastDay.reduce((total, sample) => total + sample.latenciaMs, 0) / lastDay.length),
  },
  history,
  incidents: incidents.map(({ id, nome, abertoEm, recuperadoEm }) => ({ id, nome, abertoEm, recuperadoEm })).reverse(),
}
