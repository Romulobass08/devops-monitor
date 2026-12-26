const paths = {
  pulse: 'M2 12h5l3-8 4 16 3-8h5',
  dashboard: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  server: 'M3 3h18v7H3zm0 11h18v7H3zM6 6.5h1m-1 11h1',
  alert: 'M12 3 2 20h20zM12 9v4m0 3h.01',
  history: 'M3 12a9 9 0 1 1 2 5.6M3 5v7h7m2-5v5l3 2',
  book: 'M3 4h5a4 4 0 0 1 4 4v13a4 4 0 0 0-4-4H3zm18 0h-5a4 4 0 0 0-4 4v13a4 4 0 0 1 4-4h5z',
  menu: 'M3 4h18v16H3zm6 0v16m6-11-3 3 3 3',
  refresh: 'M20 7a9 9 0 1 0 1 8m-1-12v5h-5',
  exit: 'M10 4H4v16h6m4-13 5 5-5 5m-5-5h10',
  check: 'm5 12 4 4L19 6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l3 2',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  shield: 'm12 2 8 4v6c0 4-3 7-8 10-5-3-8-6-8-10V6zm-4 10 3 3 5-6',
  database: 'M4 6a8 3 0 0 0 16 0 8 3 0 0 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  wave: 'M5 9a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-5 4a2 2 0 0 1 2 0m-1 3h.01',
  play: 'm8 4 13 8-13 8z',
  settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-7 2v4',
  box: 'm12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-9 5v10',
}

export type IconName = keyof typeof paths

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}
