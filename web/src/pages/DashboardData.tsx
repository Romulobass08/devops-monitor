import { Icon, type IconName } from '../Icon.js'
import { lazy, Suspense, useState } from 'react'
import { date, metricValue, recentSamples, serviceHealth, type Snapshot } from './monitor-data.js'
import { Columns, Metric, Metrics, Panel, Pill, Row, ServiceList, TableBox, Timeline } from './Monitor.styles.js'

const MonitorChart = lazy(() => import('./MonitorChart.js'))

export function DashboardData({ snapshot }: { snapshot: Snapshot }) {
  const [historyPage, setHistoryPage] = useState(1)
  const pageSize = 40
  const maxPage = Math.max(1, Math.ceil(snapshot.history.length / pageSize))
  const page = Math.min(historyPage, maxPage)
  const recent = [...snapshot.history].reverse().slice((page - 1) * pageSize, page * pageSize)
  const metrics: { icon: IconName; title: string; value: string | number; scope: string; tone?: string }[] = [
    { icon: 'pulse', title: 'Disponibilidade geral', value: metricValue(snapshot.summary.disponibilidade, '%'), scope: 'Últimas 24 horas' },
    { icon: 'check', title: 'Serviços online', tone: 'healthy', value: snapshot.services.filter(item => serviceHealth(item).tone === 'healthy').length, scope: 'Entre os serviços listados' },
    { icon: 'server', title: 'Serviços indisponíveis', tone: 'danger', value: snapshot.services.filter(item => serviceHealth(item).tone === 'danger').length, scope: 'Entre os serviços listados' },
    { icon: 'clock', title: 'Latência média', value: metricValue(snapshot.summary.latencia, ' ms'), scope: 'Últimas 24 horas' },
    { icon: 'alert', title: 'Incidentes ativos', tone: 'warning', value: snapshot.incidents.filter(item => !item.recuperadoEm).length, scope: 'Entre os 50 mais recentes' },
  ]
  const events = snapshot.incidents.flatMap(item => {
    const opening = { key: item.id + '-opened', name: item.nome, time: item.abertoEm, recovered: false }
    return item.recuperadoEm
      ? [opening, { key: item.id + '-recovered', name: item.nome, time: item.recuperadoEm, recovered: true }]
      : [opening]
  }).sort((a, b) => Date.parse(b.time) - Date.parse(a.time))

  return <>
    <Metrics aria-label="Indicadores de monitoramento" role="region">
      {metrics.map(metric => <Metric as="div" key={metric.title} data-tone={metric.tone}>
        <span className="metric-label"><span className="tile"><Icon name={metric.icon} size={16} /></span>{metric.title}</span>
        <strong>{metric.value}</strong><small>{metric.scope}</small>
      </Metric>)}
    </Metrics>
    <Columns>
      <Panel aria-labelledby="availability-title">
        <div className="panel-heading"><span className="tile"><Icon name="pulse" /></span>
          <div><h2 id="availability-title">Disponibilidade</h2><p>{snapshot.history.length > 100 ? 'Percentual de respostas disponíveis por dia (UTC).' : '100% indica resposta disponível. 0% indica falha.'}</p></div>
        </div>
        <Suspense fallback={<p role="status">Carregando gráfico…</p>}><MonitorChart history={snapshot.history} mode="availability" /></Suspense>
      </Panel>
      <Panel aria-labelledby="latency-title">
        <div className="panel-heading"><span className="tile"><Icon name="clock" /></span>
          <div><h2 id="latency-title">Tempo de resposta</h2><p>{snapshot.history.length > 100 ? 'Latência média por dia (UTC), em milissegundos.' : 'Latência das verificações recentes, em milissegundos.'}</p></div>
        </div>
        <Suspense fallback={<p role="status">Carregando gráfico…</p>}><MonitorChart history={snapshot.history} mode="latency" /></Suspense>
      </Panel>
    </Columns>
    <Columns>
      <Panel id="services" tabIndex={-1} aria-labelledby="services-title">
        <div className="panel-heading"><span className="tile"><Icon name="server" /></span>
          <div><h2 id="services-title">Saúde dos serviços</h2><p>Estado atual e até 12 verificações recentes por serviço.</p></div>
        </div>
        {snapshot.services.length ? <ServiceList>{snapshot.services.map(service => {
          const health = serviceHealth(service)
          const samples = recentSamples(service, snapshot)
          const latest = samples.at(-1)
          const sequence = samples.map(sample => (sample.disponivel ? 'disponível' : 'indisponível')).join(', ')
          return <li key={service.id}>
            <Row className="service-title"><strong>{service.nome}</strong>
              <Pill $tone={health.tone}><span className="dot" />{health.label}</Pill>
            </Row>
            {latest ? <>
              <div className="signal" role="img" aria-label={'Verificações da mais antiga à mais recente: ' + sequence}>
                {samples.map((sample, index) => <span key={index} data-healthy={Boolean(sample.disponivel)}
                  title={date(sample.horario) + ' · ' + (sample.disponivel ? 'Disponível' : 'Indisponível')} />)}
              </div>
              <small>Última verificação <time dateTime={latest.horario}>{date(latest.horario)}</time></small>
            </> : <small>Sem histórico individual identificado.</small>}
          </li>
        })}</ServiceList> : <p>Nenhum serviço cadastrado.</p>}
      </Panel>
      <Panel id="incidents" tabIndex={-1} aria-labelledby="incidents-title">
        <div className="panel-heading"><span className="tile"><Icon name="alert" /></span>
          <div><h2 id="incidents-title">Incidentes e recuperações</h2><p>Linha do tempo dos incidentes retornados, do evento mais recente ao mais antigo.</p></div>
        </div>
        {events.length ? <Timeline>{events.map(event => <li key={event.key} data-recovered={event.recovered}>
          <Row><strong>{event.name}</strong><Pill $tone={event.recovered ? 'healthy' : 'danger'}>
            {event.recovered ? 'Recuperação' : 'Abertura de incidente'}
          </Pill></Row>
          <time dateTime={event.time}>{date(event.time)}</time>
        </li>)}</Timeline> : <p>Nenhum incidente registrado.</p>}
      </Panel>
    </Columns>
    <Panel id="history" tabIndex={-1} aria-labelledby="history-title">
      <div className="panel-heading"><span className="tile"><Icon name="history" /></span>
        <div><h2 id="history-title">Histórico de verificações</h2><p>Resultados individuais, do mais recente ao mais antigo.</p></div>
      </div>
      {snapshot.history.length ? <TableBox tabIndex={0} role="region" aria-label="Tabela de verificações">
        <table>
          <thead><tr><th scope="col">Horário</th><th scope="col">Serviço</th><th scope="col">Estado</th>
            <th scope="col">HTTP</th><th scope="col">Latência</th></tr></thead>
          <tbody>{recent.map((item, index) => <tr key={index}>
            <td><time dateTime={item.horario}>{date(item.horario)}</time></td><td>{item.nome}</td>
            <td><Pill $tone={item.disponivel ? 'healthy' : 'danger'}>{item.disponivel ? 'Disponível' : 'Indisponível'}</Pill></td>
            <td>{item.codigoHttp ?? '—'}</td><td>{item.latenciaMs} ms</td>
          </tr>)}</tbody>
        </table>
      </TableBox> : <p>Nenhuma verificação registrada.</p>}
      {maxPage > 1 && <Row><button type="button" disabled={page === 1} onClick={() => setHistoryPage(page - 1)}>Anterior</button>
        <span>Página {page} de {maxPage}</span><button type="button" disabled={page === maxPage} onClick={() => setHistoryPage(page + 1)}>Próxima</button></Row>}
    </Panel>
  </>
}
