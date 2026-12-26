import { demoPreparing, isTemporaryReadError, readDemo } from '../demo-read.js'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { io } from 'socket.io-client'
import { Chart, CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { api, errorMessage, useAuth } from '../auth.js'
import { Button, ErrorMessage, Loading } from '../components.js'
import { ChartBox, Form, Layout, Metric, Panel, Row, TableBox } from './Monitor.styles.js'

type Service = { id: number; nome: string; estado: string; ativo: number; url?: string }
type Sample = { nome: string; disponivel: number; latenciaMs: number; horario: string; codigoHttp: number | null }
type Snapshot = {
  services: Service[]
  summary: { total: number; disponibilidade: number | string | null; latencia: number | string | null }
  history: Sample[]
  incidents: { id: number; nome: string; abertoEm: string; recuperadoEm: string | null }[]
}
const format = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const date = (value: string) => format.format(new Date(value))
const states: Record<string, string> = { pendente: 'Pendente', disponivel: 'Disponível', indisponivel: 'Indisponível' }
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip)

function Latency({ history }: { history: Sample[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!canvas.current || !history.length) return
    const chart = new Chart(canvas.current, {
      type: 'line',
      data: { labels: history.map(sample => date(sample.horario)), datasets: [{
        label: 'Latência (ms)', data: history.map(sample => sample.latenciaMs),
        borderColor: '#15803d', pointRadius: 2,
      }] },
      options: { maintainAspectRatio: false, animation: false, scales: { y: { beginAtZero: true } } },
    })
    return () => chart.destroy()
  }, [history])
  return <ChartBox><canvas ref={canvas} role="img" aria-label="Latência das verificações em milissegundos. Valores na tabela de histórico." /></ChartBox>
}

export function Monitor({ demo = false }: { demo?: boolean }) {
  const { token, user, logout } = useAuth()
  const [snapshot, setSnapshot] = useState<Snapshot>()
  const [services, setServices] = useState<Service[]>([])
  const [demoUnavailable, setDemoUnavailable] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [online, setOnline] = useState(false)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const admin = !demo && user?.papel === 'admin'
  useEffect(() => {
    if (demo || !token) return
    const controller = new AbortController()
    const headers = { Authorization: 'Bearer ' + token }
    void api.get<{ resultado: Snapshot[] }>('/monitor', { signal: controller.signal, headers })
      .then(result => { setSnapshot(result.data.resultado[0]); setError('') })
      .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)) })
    if (admin) {
      void api.get<{ resultado: Service[] }>('/servicos', { signal: controller.signal, headers })
        .then(result => setServices(result.data.resultado))
        .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)) })
    }
    return () => controller.abort()
  }, [demo, token, admin, revision])
  useEffect(() => {
    if (!demo) return
    const controller = new AbortController()
    setDemoUnavailable(false)
    setError('')
    void readDemo<{ status: boolean; resultado: Snapshot[] }>(api, '/demo', controller.signal)
      .then(data => {
        if (controller.signal.aborted) return
        const result = data?.resultado?.[0]
        if (data?.status === true && result?.summary && Array.isArray(result.services) &&
            Array.isArray(result.history) && Array.isArray(result.incidents)) setSnapshot(result)
        else setError('Não foi possível confirmar a configuração da demonstração.')
      })
      .catch(failure => {
        if (controller.signal.aborted) return
        if (isTemporaryReadError(failure)) setDemoUnavailable(true)
        else setError('Não foi possível confirmar a configuração da demonstração.')
      })
    return () => controller.abort()
  }, [demo, revision])
  useEffect(() => {
    if (demo || !token) return
    const origin = import.meta.env.MODE === 'vercel' ? import.meta.env.VITE_SOCKET_ORIGIN : 'http://localhost:3006'
    if (!origin) return
    const socket = io(origin, { transports: ['websocket'], auth: { token } })
    socket.on('connect', () => { setOnline(true); setRevision(value => value + 1) })
    socket.on('disconnect', () => setOnline(false))
    socket.on('monitor:alterado', () => setRevision(value => value + 1))
    return () => { socket.removeAllListeners(); socket.disconnect(); setOnline(false) }
  }, [demo, token])

  async function change(path: string, method: 'POST' | 'PATCH', data: object) {
    if (busy) return
    setBusy(true); setError(''); setNotice('')
    try {
      await api.request({ url: path, method, data, headers: { Authorization: 'Bearer ' + token } })
      setNotice('Serviço salvo.')
      setRevision(value => value + 1)
      return true
    } catch (error) { setError(errorMessage(error)) }
    finally { setBusy(false) }
  }
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    if (await change('/servicos', 'POST', { nome: fields.get('nome'), url: fields.get('url') })) form.reset()
  }

  return <Layout>
    <Row><h1>{demo ? 'Demonstração' : 'Visão operacional'}</h1>
      {demo ? <Link to="/login">Entrar</Link> : <>
        <span role="status">{online ? 'Ao vivo' : 'Sem atualização ao vivo'}</span>
        <Button onClick={() => setRevision(value => value + 1)}>Atualizar</Button>
        <Button onClick={() => void logout().catch(error => setError(errorMessage(error)))}>Sair</Button>
      </>}
    </Row>
    {demo && <p>Dados fictícios em modo somente leitura.</p>}
    {error && <ErrorMessage>{error}</ErrorMessage>}
    {notice && <p role="status">{notice}</p>}
    {!snapshot && !error && !demoUnavailable && (demo ? <p role="status"><progress aria-label="Carregando demonstração" /> {demoPreparing}</p> : <Loading />)}
    {demoUnavailable && <><ErrorMessage>A demonstração continua indisponível. Tente novamente em instantes.</ErrorMessage>
      <Button onClick={() => setRevision(value => value + 1)}>Tentar novamente</Button></>}
    {snapshot && <>
      <Row>
        <Metric>Disponibilidade<strong>{snapshot.summary.disponibilidade ?? '—'}{snapshot.summary.disponibilidade !== null && '%'}</strong>Últimas 24 horas</Metric>
        <Metric>Latência média<strong>{snapshot.summary.latencia ?? '—'}{snapshot.summary.latencia !== null && ' ms'}</strong>Últimas 24 horas</Metric>
        <Metric>Incidentes recentes em aberto<strong>{snapshot.incidents.filter(item => !item.recuperadoEm).length}</strong>Entre os 50 mais recentes</Metric>
      </Row>
      <Panel><h2>Serviços</h2>{snapshot.services.length ? <ul>{snapshot.services.map(item =>
        <li key={item.id}>{item.nome} · {item.ativo ? states[item.estado] : 'Pausado'}</li>)}</ul> : <p>Nenhum serviço cadastrado.</p>}</Panel>
      <Panel><h2>Latência recente</h2>{snapshot.history.length ? <Latency history={snapshot.history} /> : <p>Nenhuma verificação registrada.</p>}</Panel>
      <Panel><h2>Histórico de verificações</h2><TableBox><table>
        <thead><tr><th>Horário</th><th>Serviço</th><th>Estado</th><th>HTTP</th><th>Latência</th></tr></thead>
        <tbody>{[...snapshot.history].reverse().map((item, index) => <tr key={index}>
          <td>{date(item.horario)}</td><td>{item.nome}</td><td>{item.disponivel ? 'Disponível' : 'Indisponível'}</td>
          <td>{item.codigoHttp ?? '—'}</td><td>{item.latenciaMs} ms</td>
        </tr>)}</tbody>
      </table></TableBox></Panel>
      <Panel><h2>Incidentes e recuperação</h2>{snapshot.incidents.length ? <ul>{snapshot.incidents.map(item =>
        <li key={item.id}>{item.nome} · {date(item.abertoEm)} · {item.recuperadoEm ? 'Recuperado em ' + date(item.recuperadoEm) : 'Em aberto'}</li>)}</ul> : <p>Nenhum incidente registrado.</p>}</Panel>
    </>}
    {admin && <Panel><h2>Administração de serviços</h2>
      <Form onSubmit={create}><label>Nome<input name="nome" required minLength={2} maxLength={100} /></label>
        <label>URL HTTPS autorizada<input name="url" type="url" required maxLength={500} /></label>
        <Button disabled={busy}>Cadastrar</Button></Form>
      {services.map(item => <Row key={item.id}><span>{item.nome} · {item.url}</span>
        <Button disabled={busy} onClick={() => void change('/servicos/' + item.id, 'PATCH', { ativo: !item.ativo })}>{item.ativo ? 'Pausar' : 'Reativar'}</Button></Row>)}
    </Panel>}
  </Layout>
}
