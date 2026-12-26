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
    const color = availability ? '#49d5bc' : '#D3B48A'
    const daily = history.length > 100
    const units = new Map<string, { count: number; total: number }>()
    const points = history.map(sample => ({
      title: sample.nome + ' · ' + date(sample.horario),
      label: date(sample.horario),
      value: availability ? Number(Boolean(sample.disponivel)) * 100 : sample.latenciaMs,
    }))
    if (daily) {
      for (const [index, sample] of history.entries()) {
        const day = sample.horario.slice(0, 10)
        const group = units.get(day) ?? { count: 0, total: 0 }
        group.count++
        group.total += points[index].value
        units.set(day, group)
      }
    }
    const series = daily ? [...units].map(([day, group]) => {
      const label = day.split('-').reverse().join('/')
      return { label, title: label + ' · ' + group.count + ' verificações (UTC)', value: group.total / group.count }
    }) : points
    const chart = new Chart(canvas.current, {
      type: 'line',
      data: {
        labels: series.map(item => item.label),
        datasets: [{
          data: series.map(item => item.value),
          borderColor: color, backgroundColor: color + '24', fill: true, borderWidth: 2,
          pointRadius: history.length === 1 ? 4 : 0, pointHitRadius: 12,
          stepped: availability && !daily, tension: 0,
        }],
      },
      options: {
        maintainAspectRatio: false, animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: {
            callbacks: {
              title: items => series[items[0].dataIndex].title,
              label: item => daily ? (item.parsed.y ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + (availability ? '%' : ' ms')
                : availability ? (item.parsed.y ? 'Disponível' : 'Indisponível') : item.parsed.y + ' ms',
            },
          },
        },
        scales: {
          x: { ticks: { color: '#C9BBAA', autoSkip: true, maxTicksLimit: 5, maxRotation: 0 }, grid: { display: false } },
          y: {
            beginAtZero: true, max: availability ? 100 : undefined,
            ticks: { color: '#C9BBAA', stepSize: availability ? (daily ? 25 : 100) : undefined, callback: value => value + (availability ? '%' : ' ms') },
            grid: { color: '#45382D' },
          },
        },
      },
    })
    return () => chart.destroy()
  }, [history, availability])

  if (!history.length) return <p>Nenhuma verificação registrada.</p>
  return <ChartBox><canvas ref={canvas} role="img"
    aria-label={(availability ? 'Disponibilidade' : 'Tempo de resposta') + (history.length > 100 ? ' por dia em UTC.' : ' por verificação.') + ' Os valores individuais estão na tabela de histórico.'} /></ChartBox>
}
