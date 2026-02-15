import React from 'react'
import { useWatchlist } from '../context/WatchlistContext'
import Sparkline from './Sparkline'

function formatPrice(price) {
  if (price == null) return 'N/A'
  if (price < 0.00001) return `$${price.toExponential(2)}`
  if (price < 0.01) return `$${price.toFixed(6)}`
  if (price < 1) return `$${price.toFixed(4)}`
  if (price < 1000) return `$${price.toFixed(2)}`
  return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

function formatMarketCap(mc) {
  if (mc == null) return 'N/A'
  if (mc >= 1e9) return `$${(mc / 1e9).toFixed(2)}B`
  if (mc >= 1e6) return `$${(mc / 1e6).toFixed(2)}M`
  if (mc >= 1e3) return `$${(mc / 1e3).toFixed(1)}K`
  return `$${mc.toFixed(0)}`
}

function formatVolume(vol) {
  if (vol == null) return 'N/A'
  if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`
  if (vol >= 1e6) return `$${(vol / 1e6).toFixed(1)}M`
  if (vol >= 1e3) return `$${(vol / 1e3).toFixed(0)}K`
  return `$${vol.toFixed(0)}`
}

export default function CoinCard({ coin, onClick }) {
  const { isWatched, addToWatchlist, removeFromWatchlist } = useWatchlist()
  const watched = isWatched(coin.id)

  const change24h = coin.price_change_percentage_24h
  const change7d = coin.price_change_percentage_7d_in_currency

  const handleWatchClick = (e) => {
    e.stopPropagation()
    if (watched) {
      removeFromWatchlist(coin.id)
    } else {
      addToWatchlist(coin)
    }
  }

  const volumeToMcap = coin.total_volume && coin.market_cap
    ? ((coin.total_volume / coin.market_cap) * 100).toFixed(1)
    : null

  return (
    <div className="coin-card" onClick={() => onClick(coin.id)}>
      <div className="coin-card-header">
        <div className="coin-card-identity">
          <img src={coin.image} alt={coin.name} width={32} height={32} />
          <div>
            <span className="coin-card-name">{coin.name}</span>
            <span className="coin-card-symbol">{coin.symbol.toUpperCase()}</span>
          </div>
        </div>
        <button
          className={`watchlist-btn ${watched ? 'watched' : ''}`}
          onClick={handleWatchClick}
          title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {watched ? '\u2605' : '\u2606'}
        </button>
      </div>

      <div className="coin-card-price">
        <span className="price">{formatPrice(coin.current_price)}</span>
        <span className={`change ${change24h >= 0 ? 'positive' : 'negative'}`}>
          {change24h != null ? `${change24h >= 0 ? '+' : ''}${change24h.toFixed(2)}%` : 'N/A'}
        </span>
      </div>

      {coin.sparkline_in_7d?.price && (
        <Sparkline data={coin.sparkline_in_7d.price} positive={change7d >= 0} />
      )}

      <div className="coin-card-metrics">
        <div className="metric">
          <span className="metric-label">MCap</span>
          <span className="metric-value">{formatMarketCap(coin.market_cap)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Vol 24h</span>
          <span className="metric-value">{formatVolume(coin.total_volume)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Vol/MCap</span>
          <span className={`metric-value ${volumeToMcap > 20 ? 'highlight' : ''}`}>
            {volumeToMcap ? `${volumeToMcap}%` : 'N/A'}
          </span>
        </div>
        <div className="metric">
          <span className="metric-label">7d</span>
          <span className={`metric-value ${change7d >= 0 ? 'positive' : 'negative'}`}>
            {change7d != null ? `${change7d >= 0 ? '+' : ''}${change7d.toFixed(1)}%` : 'N/A'}
          </span>
        </div>
      </div>
    </div>
  )
}
