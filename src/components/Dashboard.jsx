import React from 'react'
import { useTrending, useMemeCoins, useGlobalData } from '../hooks/useCrypto'
import CoinCard from './CoinCard'

function GlobalStats({ data }) {
  if (!data) return null
  const mcapChange = data.market_cap_change_percentage_24h_usd

  return (
    <div className="global-stats">
      <div className="global-stat">
        <span className="global-stat-label">Total Market Cap</span>
        <span className="global-stat-value">
          ${(data.total_market_cap?.usd / 1e12).toFixed(2)}T
        </span>
        <span className={`global-stat-change ${mcapChange >= 0 ? 'positive' : 'negative'}`}>
          {mcapChange >= 0 ? '+' : ''}{mcapChange?.toFixed(2)}%
        </span>
      </div>
      <div className="global-stat">
        <span className="global-stat-label">24h Volume</span>
        <span className="global-stat-value">
          ${(data.total_volume?.usd / 1e9).toFixed(1)}B
        </span>
      </div>
      <div className="global-stat">
        <span className="global-stat-label">BTC Dominance</span>
        <span className="global-stat-value">{data.market_cap_percentage?.btc?.toFixed(1)}%</span>
      </div>
      <div className="global-stat">
        <span className="global-stat-label">Active Coins</span>
        <span className="global-stat-value">{data.active_cryptocurrencies?.toLocaleString()}</span>
      </div>
    </div>
  )
}

export default function Dashboard({ onCoinSelect }) {
  const { data: trending, loading: trendingLoading, error: trendingError } = useTrending()
  const { data: memeCoins, loading: memeLoading, error: memeError } = useMemeCoins()
  const { data: globalData } = useGlobalData()

  return (
    <div className="dashboard">
      <GlobalStats data={globalData} />

      <section className="section">
        <h2 className="section-title">Trending Coins</h2>
        {trendingLoading && <div className="loading">Loading trending coins...</div>}
        {trendingError && <div className="error">{trendingError}</div>}
        {trending && (
          <div className="trending-grid">
            {trending.map((coin) => (
              <button
                key={coin.id}
                className="trending-item"
                onClick={() => onCoinSelect(coin.id)}
              >
                <img src={coin.thumb} alt={coin.name} width={24} height={24} />
                <span className="trending-name">{coin.name}</span>
                <span className="trending-symbol">{coin.symbol.toUpperCase()}</span>
                {coin.marketCapRank && (
                  <span className="trending-rank">#{coin.marketCapRank}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Top Meme Coins by Volume</h2>
        {memeLoading && <div className="loading">Loading meme coins...</div>}
        {memeError && <div className="error">{memeError}</div>}
        {memeCoins && (
          <div className="coin-grid">
            {memeCoins.slice(0, 12).map((coin) => (
              <CoinCard key={coin.id} coin={coin} onClick={onCoinSelect} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
