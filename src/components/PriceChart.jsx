import React from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

function formatChartPrice(price) {
  if (price < 0.00001) return price.toExponential(2)
  if (price < 0.01) return price.toFixed(6)
  if (price < 1) return price.toFixed(4)
  if (price < 1000) return `$${price.toFixed(2)}`
  return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { date, price } = payload[0].payload
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-date">
        {new Date(date).toLocaleString()}
      </div>
      <div className="chart-tooltip-price">{formatChartPrice(price)}</div>
    </div>
  )
}

export default function PriceChart({ data }) {
  if (!data?.prices?.length) return <div className="no-chart">No chart data</div>

  const chartData = data.prices.map(([timestamp, price]) => ({
    date: timestamp,
    price,
  }))

  const firstPrice = chartData[0].price
  const lastPrice = chartData[chartData.length - 1].price
  const isPositive = lastPrice >= firstPrice
  const color = isPositive ? 'var(--green)' : 'var(--red)'

  return (
    <div className="price-chart">
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tickFormatter={(ts) => {
              const d = new Date(ts)
              return chartData.length > 48 * 7
                ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                : d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
            }}
            stroke="var(--text-muted)"
            tick={{ fontSize: 11 }}
            minTickGap={40}
          />
          <YAxis
            domain={['auto', 'auto']}
            tickFormatter={(v) => formatChartPrice(v)}
            stroke="var(--text-muted)"
            tick={{ fontSize: 11 }}
            width={80}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="price"
            stroke={color}
            strokeWidth={2}
            fill="url(#priceGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
