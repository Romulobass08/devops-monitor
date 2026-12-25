const start = Date.UTC(2026, 11, 25, 10)
const history = Array.from({ length: 24 }, (_, index) => ({
  nome: index % 2 ? 'API de pedidos' : 'Portal do cliente',
  disponivel: Number(index !== 11 && index !== 13),
  latenciaMs: 90 + (index * 37) % 170 + (index === 11 || index === 13 ? 340 : 0),
  codigoHttp: index === 11 || index === 13 ? 503 : 200,
  horario: new Date(start + index * 60_000).toISOString(),
}))

export const demo = {
  services: [
    { id: 1, nome: 'Portal do cliente', estado: 'disponivel', ativo: 1 },
    { id: 2, nome: 'API de pedidos', estado: 'disponivel', ativo: 1 },
  ],
  summary: { total: history.length, disponibilidade: 91.67, latencia: Math.round(
    history.reduce((total, sample) => total + sample.latenciaMs, 0) / history.length) },
  history,
  incidents: [{ id: 1, nome: 'API de pedidos', abertoEm: history[11].horario, recuperadoEm: history[15].horario }],
}
