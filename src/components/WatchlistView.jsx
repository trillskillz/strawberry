import React, { useState, useEffect } from 'react'
import { useWatchlist } from '../context/WatchlistContext'
import { fetchCoinDetail } from '../api/coingecko'

function formatPrice(price) {
  if (price == null) return 'N/A'
  if (price < 0.00001) return `$${price.toExponential(2)}`
  if (price < 0.01) return `$${price.toFixed(6)}`
  if (price < 1) return `$${price.toFixed(4)}`
  return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

function formatMarketCap(mc) {
  if (mc == null) return 'N/A'
  if (mc >= 1e9) return `$${(mc / 1e9).toFixed(2)}B`
  if (mc >= 1e6) return `$${(mc / 1e6).toFixed(2)}M`
  return `$${mc.toFixed(0)}`
}

export default function WatchlistView({ onCoinSelect }) {
  const { watchlist, removeFromWatchlist } = useWatchlist()
  const [coinData, setCoinData] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (watchlist.length === 0) return

    setLoading(true)
    // Fetch details for each watched coin (with delays to avoid rate limiting)
    const fetchAll = async () => {
      const data = {}
      for (const coin of watchlist) {
        try {
          const detail = await fetchCoinDetail(coin.id)
          data[coin.id] = detail
        } catch {
          // Skip failed fetches
        }
      }
      setCoinData(data)
      setLoading(false)
    }
    fetchAll()
  }, [watchlist])

  if (watchlist.length === 0) {
    return (
      <div className="watchlist-empty">
        <div className="empty-icon">{'\u2606'}</div>
        <h2>Your Watchlist is Empty</h2>
        <p>Click the star icon on any coin to add it to your watchlist for quick access.</p>
      </div>
    )
  }

  return (
    <div className="watchlist-view">
      <h2 className="section-title">Your Watchlist ({watchlist.length} coins)</h2>
      {loading && <div className="loading">Loading watchlist data...</div>}

      <div className="watchlist-table">
        <div className="table-header">
          <span className="th-coin">Coin</span>
          <span className="th-price">Price</span>
          <span className="th-change">24h</span>
          <span className="th-change">7d</span>
          <span className="th-mcap">Market Cap</span>
          <span className="th-vol">Volume</span>
          <span className="th-action">Action</span>
        </div>
        {watchlist.map((coin) => {
          const detail = coinData[coin.id]
          const md = detail?.market_data
          return (
            <div key={coin.id} className="table-row" onClick={() => onCoinSelect(coin.id)}>
              <span className="td-coin">
                <img src={coin.thumb || detail?.image?.thumb} alt="" width={24} height={24} />
                <span className="td-name">{coin.name}</span>
                <span className="td-symbol">{coin.symbol.toUpperCase()}</span>
              </span>
              <span className="td-price">{formatPrice(md?.current_price?.usd)}</span>
              <span className={`td-change ${(md?.price_change_percentage_24h || 0) >= 0 ? 'positive' : 'negative'}`}>
                {md?.price_change_percentage_24h != null
                  ? `${md.price_change_percentage_24h.toFixed(2)}%`
                  : 'N/A'}
              </span>
              <span className={`td-change ${(md?.price_change_percentage_7d || 0) >= 0 ? 'positive' : 'negative'}`}>
                {md?.price_change_percentage_7d != null
                  ? `${md.price_change_percentage_7d.toFixed(2)}%`
                  : 'N/A'}
              </span>
              <span className="td-mcap">{formatMarketCap(md?.market_cap?.usd)}</span>
              <span className="td-vol">{formatMarketCap(md?.total_volume?.usd)}</span>
              <span className="td-action">
                <button
                  className="remove-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFromWatchlist(coin.id)
                  }}
                >
                  Remove
                </button>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
