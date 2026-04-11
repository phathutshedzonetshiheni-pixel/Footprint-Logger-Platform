import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title)

const COLORS = {
  food: '#2d8f5f',
  transport: '#3b82c4',
  energy: '#c9a227',
}

export function CategoryDoughnut({ totalsByCategory }) {
  const labels = ['Food', 'Transport', 'Energy']
  const keys = ['food', 'transport', 'energy']
  const data = keys.map((k) => Math.round((totalsByCategory[k] || 0) * 1000) / 1000)

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: keys.map((k) => COLORS[k]),
        borderWidth: 0,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
      title: { display: true, text: 'Share by category (kg CO₂e)' },
    },
  }

  const sum = data.reduce((a, b) => a + b, 0)
  if (sum === 0) {
    return (
      <div className="chart-wrap chart-wrap--placeholder" role="status">
        <p className="chart-empty">No emissions in this view — add activities to see the chart.</p>
      </div>
    )
  }

  return (
    <div className="chart-wrap" style={{ maxHeight: 280 }}>
      <Doughnut data={chartData} options={options} />
    </div>
  )
}

export function WeeklyBar({ weeklyBreakdown }) {
  const labels = (weeklyBreakdown || []).map((d) => d.date.slice(5))
  const data = (weeklyBreakdown || []).map((d) => Math.round(d.co2eKg * 1000) / 1000)

  const chartData = {
    labels,
    datasets: [
      {
        label: 'kg CO₂e',
        data,
        backgroundColor: 'rgba(30, 92, 58, 0.75)',
        borderRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'This week (kg CO₂e per day)' },
    },
    scales: {
      y: { beginAtZero: true },
    },
  }

  if (!weeklyBreakdown?.length) {
    return (
      <div className="chart-wrap chart-wrap--placeholder" role="status">
        <p className="chart-empty">No daily totals for this week yet — log activities to see the chart.</p>
      </div>
    )
  }

  return (
    <div className="chart-wrap" style={{ maxHeight: 280 }}>
      <Bar data={chartData} options={options} />
    </div>
  )
}
