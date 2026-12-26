import { useEffect, useRef } from 'react'
import { Chart, CategoryScale, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { date, type Sample } from './monitor-data.js'
import { ChartBox } from './Monitor.styles.js'

Chart.register(CategoryScale, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip)

export default function MonitorChart({ history, mode }: { history: Sample[]; mode: 'availability' | 'latency' }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const availability = mode === 'availability'

  useEffect(() => {
    if (!canvas.current || !history.length) return
    const color = availability ? '#49d5bc' : '#4ab5ff'
    const chart = new Chart(canvas.current, {
      type: 'line',
      data: {
        labels: history.map(sample => date(sample.horario)),
        datasets: [{
          data: history.map(sample => availability ? Number(Boolean(sample.disponivel)) * 100 : sample.latenciaMs),
          borderColor: color, backgroundColor: color + '24', fill: true, borderWidth: 2,
          pointRadius: history.length === 1 ? 4 : 0, pointHitRadius: 12,
          stepped: availability, tension: 0,
        }],
      },
      options: {
        maintainAspectRatio: false, animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: {
            callbacks: {
              title: items => {
                const sample = history[items[0].dataIndex]
                return sample.nome + ' · ' + date(sample.horario)
              },
              label: item => availability ? (item.parsed.y ? 'Disponível' : 'Indisponível') : item.parsed.y + ' ms',
            },
          },
        },
        scales: {
          x: { ticks: { color: '#a5b8ce', autoSkip: true, maxTicksLimit: 5, maxRotation: 0 }, grid: { display: false } },
          y: {
            beginAtZero: true, max: availability ? 100 : undefined,
            ticks: { color: '#a5b8ce', stepSize: availability ? 100 : undefined, callback: value => value + (availability ? '%' : ' ms') },
            grid: { color: '#24364e' },
          },
        },
      },
    })
    return () => chart.destroy()
  }, [history, availability])

  if (!history.length) return <p>Nenhuma verificação registrada.</p>
  return <ChartBox><canvas ref={canvas} role="img"
    aria-label={(availability ? 'Disponibilidade' : 'Tempo de resposta') + ' por verificação. Os valores também estão na tabela de histórico.'} /></ChartBox>
}
