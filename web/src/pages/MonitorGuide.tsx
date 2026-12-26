import { useState } from 'react'
import { Button, Modal } from '../components.js'
import { Icon, type IconName } from '../Icon.js'
import { Flow, Panel, Pill, Row, Simulation } from './Monitor.styles.js'

const flow: { icon: IconName; title: string; text: string }[] = [
  { icon: 'server', title: 'Cadastrar', text: 'Um administrador informa o nome e a URL HTTPS de uma aplicação autorizada.' },
  { icon: 'shield', title: 'Verificar', text: 'Quando ativo, o agendador consulta o destino validado e verifica se ele responde.' },
  { icon: 'clock', title: 'Medir', text: 'A API mede quanto tempo a resposta levou e registra o código HTTP, quando recebido.' },
  { icon: 'database', title: 'Armazenar', text: 'O banco guarda cada verificação e o estado do serviço na mesma transação.' },
  { icon: 'alert', title: 'Registrar incidentes', text: 'Uma queda abre um incidente. Uma verificação bem-sucedida encerra o incidente.' },
  { icon: 'wave', title: 'Atualizar o painel', text: 'O Socket.IO avisa os usuários autenticados. A interface consulta o novo estado.' },
]

const architecture: { icon: IconName; title: string; text: string }[] = [
  { icon: 'dashboard', title: 'React', text: 'Mostra indicadores, gráficos e histórico na interface do navegador.' },
  { icon: 'server', title: 'Node.js e Express', text: 'Executam a API, validam permissões e entregam os dados. A rota pública serve uma amostra fictícia.' },
  { icon: 'database', title: 'MySQL', text: 'Guarda sessões, serviços, verificações e incidentes do ambiente operacional.' },
  { icon: 'clock', title: 'Redis', text: 'Cache opcional para reduzir consultas repetidas ao banco no ambiente operacional.' },
  { icon: 'wave', title: 'Socket.IO', text: 'Avisa o painel autenticado quando os dados mudam. A demonstração carrega um snapshot.' },
  { icon: 'box', title: 'Docker', text: 'Organiza a API, o MySQL e o Redis para execução local com Docker Compose.' },
]

const tour = [
  { title: 'Indicadores', text: 'A disponibilidade e a latência resumem as verificações das últimas 24 horas. Os cards de serviços mostram os estados atuais.', target: 'overview' },
  { title: 'Serviços', text: 'Abra a seção de serviços para comparar os estados atuais e os segmentos das verificações mais recentes.', target: 'services' },
  { title: 'Incidentes', text: 'A linha do tempo mostra quando uma falha foi registrada e quando o serviço voltou a responder.', target: 'incidents' },
]

export function MonitorTour({ close }: { close: () => void }) {
  const [step, setStep] = useState(0)
  const current = tour[step]
  return <Modal title="Conheça o sistema" close={close}>
    <div aria-live="polite">
      <small>Passo {step + 1} de {tour.length}</small>
      <h3>{current.title}</h3>
      <p>{current.text}</p>
    </div>
    <p><a href={'#' + current.target} onClick={() => {
      close()
      requestAnimationFrame(() => document.getElementById(current.target)?.focus())
    }}>Abrir seção <Icon name="arrow" size={16} /></a></p>
    <Row>
      <Button type="button" onClick={close}>Fechar</Button>
      {step > 0 && <Button type="button" onClick={() => setStep(step - 1)}>Voltar</Button>}
      {step < tour.length - 1 && <Button type="button" onClick={() => setStep(step + 1)}>Próximo</Button>}
    </Row>
  </Modal>
}

const scenario = [
  { label: 'Serviço disponível', tone: 'healthy', text: 'A verificação fictícia recebeu HTTP 200. Nenhum incidente está aberto.' },
  { label: 'Incidente aberto', tone: 'danger', text: 'A resposta fictícia mudou para HTTP 503. O monitor registrou a indisponibilidade.' },
  { label: 'Serviço recuperado', tone: 'healthy', text: 'Uma nova resposta fictícia HTTP 200 encerrou o incidente.' },
]

export function HowItWorks() {
  const [step, setStep] = useState(0)
  const phase = scenario[step]
  return <Panel id="how" tabIndex={-1} aria-labelledby="how-title">
    <div className="panel-heading"><span className="tile"><Icon name="book" /></span>
      <div><h2 id="how-title">Como funciona</h2><p>Da primeira verificação à atualização do painel.</p></div>
    </div>
    <Flow>
      {flow.map(({ icon, title, text }, index) => <li key={title}>
        <span className="tile"><Icon name={icon} /></span><h3>{index + 1}. {title}</h3><p>{text}</p>
      </li>)}
    </Flow>
    <h3>Arquitetura implementada</h3>
    <p>Na demonstração, o React consulta dados fictícios da API. Banco operacional, cache, sondagens e eventos ao vivo pertencem à operação autenticada.</p>
    <Row className="architecture-path" aria-label="Fluxo operacional da interface ao banco">
      <Pill $tone="info">React</Pill><Icon name="arrow" size={17} />
      <Pill $tone="info">Node.js e Express</Pill><Icon name="arrow" size={17} />
      <Pill $tone="info">MySQL</Pill>
    </Row>
    <Flow as="ul">
      {architecture.map(({ icon, title, text }) => <li key={title}>
        <span className="tile"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p>
      </li>)}
    </Flow>
    <Simulation>
      <Row><Pill $tone="warning"><Icon name="play" size={14} /> Simulação local</Pill><strong>API de exemplo</strong></Row>
      <p>Cenário fictício executado no navegador, sem chamadas externas ou gravação de dados.</p>
      <ol>
        {scenario.map((item, index) => <li key={item.label} aria-current={step === index ? 'step' : undefined}>
          <Pill $tone={index <= step ? item.tone : 'neutral'}><span className="dot" />{item.label}</Pill>
        </li>)}
      </ol>
      <p role="status">{phase.text}</p>
      <Button type="button" onClick={() => setStep(step === 2 ? 0 : step + 1)}>
        {['Simular indisponibilidade', 'Simular recuperação', 'Reiniciar simulação'][step]}
      </Button>
    </Simulation>
  </Panel>
}
