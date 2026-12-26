import { styled } from 'styled-components'

export const Shell = styled.div`
  display: flex;
  min-height: 100vh;
  align-items: stretch;
  background: radial-gradient(ellipse at 72% 0%, #2D2721 0%, transparent 52%), #171513;
  .skip { position: absolute; z-index: 5; top: 10px; left: 10px; transform: translateY(-150%); }
  .skip:focus { transform: none; background: #312A24; padding: 10px; }
  @media (max-width: 760px) { flex-direction: column; }
`

export const Sidebar = styled.aside`
  width: 226px;
  flex: 0 0 auto;
  background: #1C1917;
  border-right: 1px solid #45382D;
  padding: 20px 14px;
  &[data-collapsed='true'] { width: 76px; }
  .side-inner { position: sticky; top: 20px; display: flex; flex-direction: column; gap: 20px; }
  .side-heading { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .side-heading strong { font-size: .9rem; }
  nav { display: flex; flex-direction: column; gap: 5px; }
  nav a { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; color: #C9BBAA; text-decoration: none; font-size: .88rem; }
  nav a:first-child { color: #E2D3BB; background: #332B25; }
  nav a:hover, nav a:focus-visible { color: #fff; background: #3A3128; }
  button { margin-left: auto; padding: 7px; min-height: 36px; display: inline-flex; align-items: center; }
  &[data-collapsed='true'] .side-text { display: none; }
  @media (max-width: 760px) {
    &, &[data-collapsed='true'] { width: 100%; padding: 10px 14px; border-right: 0; border-bottom: 1px solid #45382D; }
    .side-inner { position: static; gap: 8px; }
    nav { flex-direction: row; flex-wrap: wrap; gap: 4px; }
    nav a { min-height: 40px; }
    &[data-collapsed='true'] nav { display: none; }
    &[data-collapsed='true'] .side-heading .side-text { display: inline; }
  }
`

export const Layout = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  max-width: 1700px;
  width: 100%;
  margin-inline: auto;
  padding: clamp(14px, 2.5vw, 34px);
  .tile { width: 37px; height: 37px; flex: none; display: inline-flex; align-items: center; justify-content: center;
    border: 1px solid #594A3A; border-radius: 9px; background: #302822; color: #E2D3BB; }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: none; }
  svg { flex-shrink: 0; vertical-align: middle; }
  section[id] { scroll-margin-top: 18px; }
  p, small { color: #C9BBAA; }
`

export const Row = styled.div`display: flex; flex-wrap: wrap; align-items: center; gap: 10px;`
export const Top = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid #45382D;
  .location { color: #C9BBAA; font-size: .88rem; }
  a { font-weight: 650; }
`
export const Hero = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: clamp(18px, 3.3vw, 36px);
  border: 1px solid #594A3A;
  border-radius: 16px;
  background: radial-gradient(ellipse at 92% 15%, #40372D, transparent 68%),
    linear-gradient(110deg, #2D2721, #24201C);
  box-shadow: 0 14px 36px #0B090845;
  h1 { font-size: clamp(1.75rem, 3.7vw, 2.75rem); margin: 7px 0; }
  small { display: inline-flex; align-items: center; gap: 7px; color: #E2D3BB; font-size: .8rem; letter-spacing: .06em; }
  p { max-width: 62ch; }
  button { display: inline-flex; align-items: center; gap: 8px; }
`

export const Panel = styled.section`
  min-width: 0;
  padding: clamp(14px, 2vw, 22px);
  border: 1px solid #45382D;
  border-radius: 14px;
  background: #24201C;
  box-shadow: 0 10px 24px #09070535;
  h2 { font-size: 1.1rem; }
  .panel-heading { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
  .panel-heading p { font-size: .85rem; }
  h3 { font-size: .98rem; margin: 0; }
  & > h3 { margin-bottom: 6px; }
  .architecture-path { margin-top: 12px; color: #E2D3BB; }
  li { overflow-wrap: anywhere; }
`
export const Metrics = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`
export const Metric = styled(Panel)`
  flex: 1 1 155px;
  min-width: min(148px, 100%);
  padding: 14px;
  .metric-label { display: flex; align-items: center; gap: 8px; color: #DCCEBE; font-size: .83rem; }
  .tile { width: 30px; height: 30px; }
  &[data-tone="healthy"] .tile { color: #57e1b2; background: #123b39; }
  &[data-tone="danger"] .tile { color: #ffa1ab; background: #3d273a; }
  &[data-tone="warning"] .tile { color: #ffcf73; background: #3c3325; }
  strong { display: block; margin-top: 10px; font-size: clamp(1.5rem, 2.7vw, 2rem); font-variant-numeric: tabular-nums; line-height: 1.25; }
  small { font-size: .75rem; }
`
export const Columns = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  > section { flex: 1 1 370px; max-width: 100%; }
`
export const Pill = styled.span<{ $tone?: string }>`
  --marker: #C9BBAA;
  color: var(--marker);
  ${({ $tone }) => $tone === 'healthy' && '--marker: #57e1b2;'}
  ${({ $tone }) => $tone === 'warning' && '--marker: #ffcf73;'}
  ${({ $tone }) => $tone === 'danger' && '--marker: #ffa1ab;'}
  ${({ $tone }) => $tone === 'info' && '--marker: #E2D3BB;'}
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px;
  border: 1px solid #594A3A; border-radius: 20px; background: #25201C;
  font-size: .77rem; font-weight: 650; max-width: 100%;
`
export const ChartBox = styled.div`position: relative; height: clamp(190px, 24vw, 260px); min-width: 0;`
export const ServiceList = styled.ul`
  padding: 0;
  margin: 0;
  list-style: none;
  > li { padding: 10px 0; border-bottom: 1px solid #45382D; }
  > li:last-child { border-bottom: 0; }
  .service-title { justify-content: space-between; }
  .signal { display: flex; gap: 4px; margin-block: 8px 4px; }
  .signal span { width: 10px; height: 13px; border-radius: 2px; background: #ef8390; }
  .signal span[data-healthy='true'] { background: #3acba3; }
`
export const Timeline = styled.ol`
  margin: 0; padding: 0 0 0 13px; list-style: none;
  > li { position: relative; padding: 4px 0 16px 16px; border-left: 1px solid #655341; }
  > li::before { content: ''; position: absolute; inset: 10px auto auto -5px; width: 9px; height: 9px;
    border-radius: 50%; background: #ff8996; }
  > li[data-recovered='true']::before { background: #4cdbb0; }
  time { font-size: .85rem; color: #C9BBAA; }
`
export const TableBox = styled.div`
  overflow: auto;
  table { width: 100%; border-collapse: collapse; font-size: .88rem; }
  th, td { text-align: left; padding: 10px; border-bottom: 1px solid #45382D; white-space: nowrap; }
  th { color: #E2D3BB; background: #2C2620; }
`
export const Form = styled.form`
  display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; margin-bottom: 14px;
  label { display: flex; flex-direction: column; gap: 4px; flex: 1 1 210px; min-width: 0; }
  input { width: 100%; padding: 8px 10px; border: 1px solid #6C5846; border-radius: 6px; background: #1C1917; color: #F5F0E9; }
`
export const Flow = styled.ol`
  margin: 14px 0 20px; padding: 0; display: flex; flex-wrap: wrap; gap: 9px; list-style: none;
  > li { flex: 1 1 176px; padding: 12px; border: 1px solid #45382D; border-radius: 10px; background: #2B2520; }
  h3 { margin: 8px 0 4px; }
  p { font-size: .86rem; }
`
export const Simulation = styled.div`
  padding: 16px; border-radius: 12px; border: 1px dashed #75604A; background: #1C1917;
  > p { margin: 8px 0; }
  ol { display: flex; gap: 8px; flex-wrap: wrap; padding: 0; list-style: none; }
  li[aria-current='step'] span { border-color: currentColor; }
`
