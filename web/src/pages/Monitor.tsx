import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { io } from 'socket.io-client'
import { api, errorMessage, useAuth } from '../auth.js'
import { Button, ErrorMessage } from '../components.js'
import { demoPreparing, isTemporaryReadError, readDemo } from '../demo-read.js'
import { Icon, type IconName } from '../Icon.js'
import { DashboardData } from './DashboardData.js'
import { HowItWorks, MonitorTour } from './MonitorGuide.js'
import { date, type Service, type Snapshot } from './monitor-data.js'
import { Form, Hero, Layout, Panel, Pill, Row, ServiceList, Shell, Sidebar, Top } from './Monitor.styles.js'

const socketOrigin = import.meta.env.MODE === 'vercel' ? import.meta.env.VITE_SOCKET_ORIGIN : 'http://localhost:3006'


export function Monitor({ demo = false }: { demo?: boolean }) {
  const { token, user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const socketEnabled = Boolean(socketOrigin)
  const [snapshot, setSnapshot] = useState<Snapshot>()
  const [services, setServices] = useState<Service[]>([])
  const [demoUnavailable, setDemoUnavailable] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [socketStatus, setSocketStatus] = useState<'connecting' | 'live' | 'reconnecting'>('connecting')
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
    if (!socketOrigin) return
    const socket = io(socketOrigin, { transports: ['websocket'], auth: { token } })
    socket.on('connect', () => { setSocketStatus('live'); setRevision(value => value + 1) })
    socket.on('disconnect', () => setSocketStatus('reconnecting'))
    socket.on('connect_error', () => setSocketStatus('reconnecting'))
    socket.on('monitor:alterado', () => setRevision(value => value + 1))
    return () => { socket.removeAllListeners(); socket.disconnect() }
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

  const links: { icon: IconName; label: string; target: string }[] = [
    { icon: 'dashboard', label: 'Visão geral', target: 'overview' },
    { icon: 'server', label: 'Serviços', target: 'services' },
    { icon: 'alert', label: 'Incidentes', target: 'incidents' },
    { icon: 'history', label: 'Histórico', target: 'history' },
  ]
  if (admin) links.push({ icon: 'settings', label: 'Administração', target: 'admin' })
  links.push({ icon: 'book', label: 'Como funciona', target: 'how' })
  const lastCheck = snapshot?.history.at(-1)
  const online = socketStatus === 'live'
  const connecting = socketStatus === 'connecting' ? 'Conectando' : 'Reconectando'
  const connection = demo ? 'Dados fictícios' : online ? 'Ao vivo' : socketEnabled ? connecting : 'Atualização manual'

  return <Shell>
    <a className="skip" href="#overview">Pular para o painel</a>
    <Sidebar data-collapsed={collapsed}>
      <div className="side-inner">
        <div className="side-heading">
          <Icon name="pulse" size={23} /><strong className="side-text">DevOps Monitor</strong>
          <Button type="button" aria-expanded={!collapsed} aria-controls="monitor-nav"
            aria-label={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
            onClick={() => setCollapsed(!collapsed)}><Icon name="menu" size={18} /></Button>
        </div>
        <nav id="monitor-nav" aria-label="Painel de monitoramento">
          {links.filter(link => snapshot || !['services', 'incidents', 'history'].includes(link.target)).map(({ icon, label, target }) => <a key={target} href={'#' + target} aria-label={label}
            title={label}><Icon name={icon} size={17} /><span className="side-text">{label}</span></a>)}
        </nav>
      </div>
    </Sidebar>
    <Layout>
      <Top>
        <span className="location">DevOps Monitor / {demo ? 'Demonstração' : 'Operação'}</span>
        <Row>
          <Pill role="status" $tone={demo ? 'info' : online ? 'healthy' : 'warning'}>
            <Icon name="wave" size={15} />{connection}
          </Pill>
          {demo ? <Link to="/login">Acesso operacional</Link> : <>
            <Button type="button" onClick={() => setRevision(value => value + 1)}><Icon name="refresh" size={16} /> Atualizar</Button>
            <Button type="button" onClick={() => void logout().catch(error => setError(errorMessage(error)))}>
              <Icon name="exit" size={16} /> Sair
            </Button>
          </>}
        </Row>
      </Top>
      <Hero id="overview" tabIndex={-1}>
        <div>
          <small><Icon name="pulse" size={16} /> {demo ? 'AMBIENTE DE DEMONSTRAÇÃO' : 'MONITORAMENTO DE INFRAESTRUTURA'}</small>
          <h1>Central de operações</h1>
          <p>{demo ? 'Explore o painel com dados fictícios em modo somente leitura.' : 'Acompanhe a saúde dos serviços, o tempo de resposta e os incidentes.'}</p>
          <p>{lastCheck ? <>Última verificação registrada <time dateTime={lastCheck.horario}>{date(lastCheck.horario)}</time></> : 'Sem verificação registrada.'}</p>
        </div>
        {snapshot && <Button type="button" onClick={() => setTourOpen(true)}><Icon name="play" size={16} /> Conheça o sistema</Button>}
      </Hero>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {notice && <p role="status">{notice}</p>}
      {!snapshot && !error && !demoUnavailable && <Panel><p role="status">
        <progress aria-label="Carregando painel" /> {demo ? demoPreparing : 'Carregando os dados de monitoramento…'}
      </p></Panel>}
      {demoUnavailable && <Panel>
        <ErrorMessage>A demonstração continua indisponível. Tente novamente em instantes.</ErrorMessage>
        <Button type="button" onClick={() => setRevision(value => value + 1)}>Tentar novamente</Button>
      </Panel>}
      {snapshot && <DashboardData snapshot={snapshot} />}
      {admin && <Panel id="admin" tabIndex={-1}>
        <div className="panel-heading"><span className="tile"><Icon name="settings" /></span><h2>Administração de serviços</h2></div>
        <Form onSubmit={create}>
          <label>Nome<input name="nome" required minLength={2} maxLength={100} /></label>
          <label>URL HTTPS autorizada<input name="url" type="url" required maxLength={500} /></label>
          <Button disabled={busy}>Cadastrar</Button>
        </Form>
        <ServiceList>{services.map(item => <li key={item.id}><Row>
          <span>{item.nome} · {item.url}</span>
          <Button type="button" disabled={busy} onClick={() => void change('/servicos/' + item.id, 'PATCH', { ativo: !item.ativo })}>
            {item.ativo ? 'Pausar' : 'Reativar'}
          </Button>
        </Row></li>)}</ServiceList>
      </Panel>}
      <HowItWorks />
      {tourOpen && <MonitorTour close={() => setTourOpen(false)} />}
    </Layout>
  </Shell>
}
