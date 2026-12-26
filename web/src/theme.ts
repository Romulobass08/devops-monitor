import { createGlobalStyle } from 'styled-components'

export const theme = {
  bg: '#171513',
  surface: '#24201C',
  ink: '#F5F0E9',
  muted: '#C9BBAA',
  line: '#45382D',
  brand: '#B49A76',
  hover: '#E2D3BB',
  dark: '#1C1917',
  accent: '#312A24',
  danger: '#ffc0c8',
  dangerBg: '#402031',
  radius: '14px',
  font: '"Segoe UI", system-ui, sans-serif',
}

declare module 'styled-components' {
  export interface DefaultTheme extends Readonly<typeof theme> {}
}

export const GlobalStyle = createGlobalStyle`
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: ${({ theme }) => theme.bg};
    color: ${({ theme }) => theme.ink};
    font-family: ${({ theme }) => theme.font};
    line-height: 1.55;
  }
  h1, h2, h3, p { margin: 0; }
  @media (prefers-reduced-motion: no-preference) {
    html { scroll-behavior: smooth; }
    a, button { transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease; }
  }
  h1 { line-height: 1.12; letter-spacing: -.04em; }
  button, input { font: inherit; }
  a { color: #E2D3BB; text-underline-offset: 3px; }
  :focus-visible { outline: 3px solid #E2D3BB; outline-offset: 3px; }
`
