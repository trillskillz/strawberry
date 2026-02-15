import React, { useState } from 'react'
import { useMemeCoins, useSmallCaps } from '../hooks/useCrypto'
import CoinCard from './CoinCard'

export default function MemeCoinsView({ onCoinSelect }) {
  const [filter, setFilter] = useState('meme')
  const [sortBy, setSortBy] = useState('volume')
  const { data: memeCoins, loading: memeLoading, error: memeError } = useMemeCoins()
  const { data: smallCaps, loading: smallLoading, error: smallError } = useSmallCaps()

  const coins = filter === 'meme' ? memeCoins : smallCaps
  const loading = filter === 'meme' ? memeLoading : smallLoading
  const error = filter === 'meme' ? memeError : smallError

  const sortedCoins = coins
    ? [...coins].sort((a, b) => {
        switch (sortBy) {
          case 'volume':
            return (b.total_volume || 0) - (a.total_volume || 0)
          case 'change24h':
            return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)
          case 'change7d':
            return (b.price_change_percentage_7d_in_currency || 0) - (a.price_change_percentage_7d_in_currency || 0)
          case 'mcap':
            return (a.market_cap || Infinity) - (b.market_cap || Infinity)
          case 'volMcap':
            return (
              ((b.total_volume || 0) / (b.market_cap || 1)) -
              ((a.total_volume || 0) / (a.market_cap || 1))
            )
          default:
            return 0
        }
      })
    : []

  return (
    <div className="memecoins-view">
      <div className="view-controls">
        <div className="filter-group">
          <label>Category:</label>
          <button
            className={`filter-btn ${filter === 'meme' ? 'active' : ''}`}
            onClick={() => setFilter('meme')}
          >
            Meme Coins
          </button>
          <button
            className={`filter-btn ${filter === 'smallcap' ? 'active' : ''}`}
            onClick={() => setFilter('smallcap')}
          >
            Small Caps (&lt;$500M)
          </button>
        </div>
        <div className="filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="volume">Volume (High to Low)</option>
            <option value="change24h">24h Change (Best)</option>
            <option value="change7d">7d Change (Best)</option>
            <option value="mcap">Market Cap (Low to High)</option>
            <option value="volMcap">Volume/MCap Ratio</option>
          </select>
        </div>
      </div>

      {loading && <div className="loading">Loading coins...</div>}
      {error && <div className="error">{error}</div>}

      {sortedCoins.length > 0 && (
        <>
          <div className="results-info">
            Showing {sortedCoins.length} {filter === 'meme' ? 'meme coins' : 'small cap coins'}
          </div>
          <div className="coin-grid">
            {sortedCoins.map((coin) => (
              <CoinCard key={coin.id} coin={coin} onClick={onCoinSelect} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
