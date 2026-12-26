export type Service = { id: number; nome: string; estado: string; ativo: number; url?: string }
export type Sample = { nome: string; disponivel: number; latenciaMs: number; horario: string; codigoHttp: number | null }
export type Snapshot = {
  services: Service[]
  summary: { total: number; disponibilidade: number | string | null; latencia: number | string | null }
  history: Sample[]
  incidents: { id: number; nome: string; abertoEm: string; recuperadoEm: string | null }[]
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

export function date(value: string) {
  return dateFormat.format(new Date(value))
}

export function metricValue(value: number | string | null, unit: string) {
  return value === null ? '—' : numberFormat.format(Number(value)) + unit
}

export function serviceHealth(service: Service) {
  if (!service.ativo) return { label: 'Pausado', tone: 'neutral' }
  if (service.estado === 'disponivel') return { label: 'Disponível', tone: 'healthy' }
  if (service.estado === 'indisponivel') return { label: 'Indisponível', tone: 'danger' }
  if (service.estado === 'degradado') return { label: 'Degradado', tone: 'warning' }
  return { label: 'Aguardando verificação', tone: 'warning' }
}

export function recentSamples(service: Service, snapshot: Snapshot) {
  // O contrato atual identifica as verificações pelo nome exibido.
  if (snapshot.services.filter(item => item.nome === service.nome).length !== 1) return []
  return snapshot.history.filter(sample => sample.nome === service.nome).slice(-12)
}
