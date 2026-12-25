import { styled } from 'styled-components'

export const Layout = styled.div`display:flex;flex-direction:column;gap:18px;min-width:0;`
export const Row = styled.div`display:flex;flex-wrap:wrap;align-items:center;gap:14px;`
export const Panel = styled.section`
  min-width:0;padding:clamp(14px,3vw,24px);border:1px solid ${({ theme }) => theme.line};
  border-radius:14px;background:${({ theme }) => theme.surface};
  h2 { font-size:1.15rem;margin-bottom:12px; }
  ul { padding-left:20px;margin:8px 0; }
  li { overflow-wrap:anywhere; }
`
export const Metric = styled(Panel)`
  flex:1 1 170px;border-top:4px solid #22c55e;
  strong { display:block;font-size:1.8rem;font-variant-numeric:tabular-nums; }
`
export const ChartBox = styled.div`position:relative;height:250px;`
export const TableBox = styled.div`
  overflow:auto;
  table { width:100%;border-collapse:collapse; }
  th,td { text-align:left;padding:8px;border-bottom:1px solid ${({ theme }) => theme.line};white-space:nowrap; }
`
export const Form = styled.form`
  display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin-bottom:14px;
  label { display:flex;flex-direction:column;gap:4px;flex:1 1 210px;min-width:0; }
  input { width:100%;padding:8px 10px;border:1px solid ${({ theme }) => theme.line};border-radius:6px; }
`
