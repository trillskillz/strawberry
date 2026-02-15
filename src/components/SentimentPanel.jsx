import React, { useState, useEffect } from 'react'
import { fetchMemeCoins } from '../api/coingecko'

function getBuzzLevel(volRatio) {
  if (volRatio > 50) return { label: 'EXTREME', class: 'extreme' }
  if (volRatio > 20) return { label: 'HIGH', class: 'high' }
  if (volRatio > 10) return { label: 'MODERATE', class: 'moderate' }
  if (volRatio > 5) return { label: 'LOW', class: 'low' }
  return { label: 'DEAD', class: 'dead' }
}

function getMomentumLabel(change) {
  if (change > 20) return { label: 'PUMPING', class: 'extreme' }
  if (change > 5) return { label: 'BULLISH', class: 'high' }
  if (change > -5) return { label: 'NEUTRAL', class: 'moderate' }
  if (change > -20) return { label: 'BEARISH', class: 'low' }
  return { label: 'DUMPING', class: 'dead' }
}

export default function SentimentPanel({ onCoinSelect }) {
  const [coins, setCoins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortBy, setSortBy] = useState('buzz')

  useEffect(() => {
    fetchMemeCoins(1, 50)
      .then((data) => {
        setCoins(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const enrichedCoins = coins.map((coin) => {
    const volRatio = coin.total_volume && coin.market_cap
      ? (coin.total_volume / coin.market_cap) * 100
      : 0
    const change24h = coin.price_change_percentage_24h || 0
    const change7d = coin.price_change_percentage_7d_in_currency || 0
    const buzz = getBuzzLevel(volRatio)
    const momentum = getMomentumLabel(change24h)

    // Composite sentiment score (0-100)
    const sentimentScore = Math.min(100, Math.max(0,
      (Math.min(volRatio, 50) / 50) * 40 + // Volume buzz (40%)
      ((change24h + 100) / 200) * 35 +       // 24h momentum (35%)
      ((change7d + 100) / 200) * 25           // 7d trend (25%)
    ))

    return { ...coin, volRatio, buzz, momentum, sentimentScore }
  })

  const sorted = [...enrichedCoins].sort((a, b) => {
    switch (sortBy) {
      case 'buzz': return b.volRatio - a.volRatio
      case 'momentum': return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)
      case 'sentiment': return b.sentimentScore - a.sentimentScore
      default: return 0
    }
  })

  if (loading) return <div className="loading">Analyzing sentiment data...</div>
  if (error) return <div className="error">{error}</div>

  // Calculate market-wide sentiment
  const avgSentiment = enrichedCoins.length > 0
    ? enrichedCoins.reduce((sum, c) => sum + c.sentimentScore, 0) / enrichedCoins.length
    : 50
  const pumping = enrichedCoins.filter((c) => (c.price_change_percentage_24h || 0) > 5).length
  const dumping = enrichedCoins.filter((c) => (c.price_change_percentage_24h || 0) < -5).length

  return (
    <div className="sentiment-panel">
      <div className="sentiment-overview">
        <h2 className="section-title">Meme Coin Market Sentiment</h2>
        <div className="sentiment-summary">
          <div className="sentiment-gauge">
            <div className="gauge-label">Market Mood</div>
            <div className="gauge-bar">
              <div
                className="gauge-fill"
                style={{
                  width: `${avgSentiment}%`,
                  backgroundColor:
                    avgSentiment > 60 ? 'var(--green)' : avgSentiment > 40 ? 'var(--yellow)' : 'var(--red)',
                }}
              />
            </div>
            <div className="gauge-value">{avgSentiment.toFixed(0)}/100</div>
          </div>
          <div className="sentiment-stats">
            <div className="sent-stat">
              <span className="sent-stat-value positive">{pumping}</span>
              <span className="sent-stat-label">Pumping (&gt;5%)</span>
            </div>
            <div className="sent-stat">
              <span className="sent-stat-value negative">{dumping}</span>
              <span className="sent-stat-label">Dumping (&lt;-5%)</span>
            </div>
            <div className="sent-stat">
              <span className="sent-stat-value">{enrichedCoins.length - pumping - dumping}</span>
              <span className="sent-stat-label">Neutral</span>
            </div>
          </div>
        </div>
      </div>

      <div className="view-controls">
        <div className="filter-group">
          <label>Sort by:</label>
          <button className={`filter-btn ${sortBy === 'buzz' ? 'active' : ''}`} onClick={() => setSortBy('buzz')}>
            Trading Buzz
          </button>
          <button className={`filter-btn ${sortBy === 'momentum' ? 'active' : ''}`} onClick={() => setSortBy('momentum')}>
            Momentum
          </button>
          <button className={`filter-btn ${sortBy === 'sentiment' ? 'active' : ''}`} onClick={() => setSortBy('sentiment')}>
            Overall Sentiment
          </button>
        </div>
      </div>

      <div className="sentiment-table">
        <div className="table-header">
          <span className="th-coin">Coin</span>
          <span className="th-price">Price</span>
          <span className="th-change">24h</span>
          <span className="th-buzz">Buzz</span>
          <span className="th-momentum">Momentum</span>
          <span className="th-score">Score</span>
        </div>
        {sorted.slice(0, 30).map((coin) => (
          <div key={coin.id} className="table-row" onClick={() => onCoinSelect(coin.id)}>
            <span className="td-coin">
              <img src={coin.image} alt="" width={20} height={20} />
              <span className="td-name">{coin.name}</span>
              <span className="td-symbol">{coin.symbol.toUpperCase()}</span>
            </span>
            <span className="td-price">
              {coin.current_price < 0.01
                ? `$${coin.current_price?.toFixed(6)}`
                : `$${coin.current_price?.toFixed(4)}`}
            </span>
            <span className={`td-change ${(coin.price_change_percentage_24h || 0) >= 0 ? 'positive' : 'negative'}`}>
              {coin.price_change_percentage_24h?.toFixed(2)}%
            </span>
            <span className={`td-buzz buzz-${coin.buzz.class}`}>{coin.buzz.label}</span>
            <span className={`td-momentum momentum-${coin.momentum.class}`}>{coin.momentum.label}</span>
            <span className="td-score">
              <div className="mini-bar">
                <div
                  className="mini-fill"
                  style={{
                    width: `${coin.sentimentScore}%`,
                    backgroundColor:
                      coin.sentimentScore > 60 ? 'var(--green)' : coin.sentimentScore > 40 ? 'var(--yellow)' : 'var(--red)',
                  }}
                />
              </div>
              <span>{coin.sentimentScore.toFixed(0)}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
