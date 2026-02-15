import React, { useState } from 'react'
import { useCoinDetail, useCoinChart } from '../hooks/useCrypto'
import { useWatchlist } from '../context/WatchlistContext'
import PriceChart from './PriceChart'

function formatNumber(n) {
  if (n == null) return 'N/A'
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  return `$${n.toFixed(2)}`
}

function formatPrice(price) {
  if (price == null) return 'N/A'
  if (price < 0.00001) return `$${price.toExponential(2)}`
  if (price < 0.01) return `$${price.toFixed(6)}`
  if (price < 1) return `$${price.toFixed(4)}`
  return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

function SentimentMeter({ score, label }) {
  return (
    <div className="sentiment-meter">
      <span className="sentiment-label">{label}</span>
      <div className="sentiment-bar">
        <div
          className="sentiment-fill"
          style={{
            width: `${Math.min(100, Math.max(0, score))}%`,
            backgroundColor:
              score > 60 ? 'var(--green)' : score > 40 ? 'var(--yellow)' : 'var(--red)',
          }}
        />
      </div>
      <span className="sentiment-score">{score.toFixed(0)}</span>
    </div>
  )
}

function computeSentiment(coin) {
  const scores = {}
  const md = coin.market_data
  if (!md) return scores

  // Volume buzz: vol/mcap ratio as a proxy for trading interest
  const volRatio = md.total_volume?.usd && md.market_cap?.usd
    ? (md.total_volume.usd / md.market_cap.usd) * 100
    : 0
  scores.tradingBuzz = Math.min(100, volRatio * 3)

  // Price momentum based on 24h change
  const change24h = md.price_change_percentage_24h || 0
  scores.momentum = Math.min(100, Math.max(0, 50 + change24h * 2))

  // Community score from CoinGecko data
  const cd = coin.community_data || {}
  const twitterFollowers = cd.twitter_followers || 0
  const redditSubs = cd.reddit_subscribers || 0
  const communityRaw = Math.log10(Math.max(1, twitterFollowers + redditSubs))
  scores.community = Math.min(100, (communityRaw / 7) * 100)

  // Developer activity
  const dd = coin.developer_data || {}
  const commits = dd.commit_count_4_weeks || 0
  const contributors = dd.pull_request_contributors || 0
  scores.development = Math.min(100, (commits + contributors * 5) * 2)

  // Overall composite
  scores.overall = (scores.tradingBuzz * 0.3 + scores.momentum * 0.3 + scores.community * 0.25 + scores.development * 0.15)

  return scores
}

export default function CoinDetail({ coinId, onClose }) {
  const [chartDays, setChartDays] = useState(7)
  const { data: coin, loading, error } = useCoinDetail(coinId)
  const { data: chartData, loading: chartLoading } = useCoinChart(coinId, chartDays)
  const { isWatched, addToWatchlist, removeFromWatchlist } = useWatchlist()

  if (loading) return <div className="detail-loading">Loading coin details...</div>
  if (error) return <div className="detail-error">{error} <button onClick={onClose}>Close</button></div>
  if (!coin) return null

  const md = coin.market_data || {}
  const watched = isWatched(coin.id)
  const sentiment = computeSentiment(coin)

  const handleWatch = () => {
    if (watched) {
      removeFromWatchlist(coin.id)
    } else {
      addToWatchlist({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        thumb: coin.image?.thumb,
      })
    }
  }

  return (
    <div className="coin-detail-overlay" onClick={onClose}>
      <div className="coin-detail" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <div className="detail-identity">
            <img src={coin.image?.large} alt={coin.name} width={48} height={48} />
            <div>
              <h2>{coin.name}</h2>
              <span className="detail-symbol">{coin.symbol?.toUpperCase()}</span>
              {md.market_cap_rank && <span className="detail-rank">Rank #{md.market_cap_rank}</span>}
            </div>
          </div>
          <div className="detail-actions">
            <button className={`watchlist-btn large ${watched ? 'watched' : ''}`} onClick={handleWatch}>
              {watched ? '\u2605 Watching' : '\u2606 Watch'}
            </button>
            <button className="close-btn" onClick={onClose}>&times;</button>
          </div>
        </div>

        <div className="detail-price-section">
          <span className="detail-price">{formatPrice(md.current_price?.usd)}</span>
          <span className={`detail-change ${(md.price_change_percentage_24h || 0) >= 0 ? 'positive' : 'negative'}`}>
            {md.price_change_percentage_24h != null
              ? `${md.price_change_percentage_24h >= 0 ? '+' : ''}${md.price_change_percentage_24h.toFixed(2)}% (24h)`
              : ''}
          </span>
        </div>

        <div className="chart-section">
          <div className="chart-timeframes">
            {[1, 7, 14, 30, 90, 365].map((d) => (
              <button
                key={d}
                className={`timeframe-btn ${chartDays === d ? 'active' : ''}`}
                onClick={() => setChartDays(d)}
              >
                {d === 1 ? '24h' : d === 365 ? '1Y' : `${d}d`}
              </button>
            ))}
          </div>
          {chartLoading ? (
            <div className="chart-loading">Loading chart...</div>
          ) : (
            chartData && <PriceChart data={chartData} />
          )}
        </div>

        <div className="detail-grid">
          <div className="detail-section">
            <h3>Fundamentals</h3>
            <div className="fundamentals-grid">
              <div className="fundamental">
                <span className="fund-label">Market Cap</span>
                <span className="fund-value">{formatNumber(md.market_cap?.usd)}</span>
              </div>
              <div className="fundamental">
                <span className="fund-label">24h Volume</span>
                <span className="fund-value">{formatNumber(md.total_volume?.usd)}</span>
              </div>
              <div className="fundamental">
                <span className="fund-label">Vol/MCap</span>
                <span className="fund-value">
                  {md.total_volume?.usd && md.market_cap?.usd
                    ? `${((md.total_volume.usd / md.market_cap.usd) * 100).toFixed(1)}%`
                    : 'N/A'}
                </span>
              </div>
              <div className="fundamental">
                <span className="fund-label">Circulating Supply</span>
                <span className="fund-value">
                  {md.circulating_supply
                    ? `${(md.circulating_supply / 1e6).toFixed(2)}M ${coin.symbol?.toUpperCase()}`
                    : 'N/A'}
                </span>
              </div>
              <div className="fundamental">
                <span className="fund-label">Total Supply</span>
                <span className="fund-value">
                  {md.total_supply
                    ? md.total_supply > 1e12
                      ? `${(md.total_supply / 1e12).toFixed(1)}T`
                      : `${(md.total_supply / 1e6).toFixed(2)}M`
                    : 'N/A'}
                </span>
              </div>
              <div className="fundamental">
                <span className="fund-label">All-Time High</span>
                <span className="fund-value">{formatPrice(md.ath?.usd)}</span>
              </div>
              <div className="fundamental">
                <span className="fund-label">ATH Change</span>
                <span className="fund-value negative">
                  {md.ath_change_percentage?.usd != null
                    ? `${md.ath_change_percentage.usd.toFixed(1)}%`
                    : 'N/A'}
                </span>
              </div>
              <div className="fundamental">
                <span className="fund-label">All-Time Low</span>
                <span className="fund-value">{formatPrice(md.atl?.usd)}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Sentiment Analysis</h3>
            <div className="sentiment-meters">
              <SentimentMeter score={sentiment.overall || 0} label="Overall" />
              <SentimentMeter score={sentiment.tradingBuzz || 0} label="Trading Buzz" />
              <SentimentMeter score={sentiment.momentum || 0} label="Momentum" />
              <SentimentMeter score={sentiment.community || 0} label="Community" />
              <SentimentMeter score={sentiment.development || 0} label="Dev Activity" />
            </div>
          </div>

          <div className="detail-section">
            <h3>Price Changes</h3>
            <div className="price-changes">
              {[
                ['1h', md.price_change_percentage_1h_in_currency?.usd],
                ['24h', md.price_change_percentage_24h],
                ['7d', md.price_change_percentage_7d],
                ['14d', md.price_change_percentage_14d],
                ['30d', md.price_change_percentage_30d],
                ['1y', md.price_change_percentage_1y],
              ].map(([label, val]) => (
                <div key={label} className="price-change-item">
                  <span className="pc-label">{label}</span>
                  <span className={`pc-value ${val >= 0 ? 'positive' : 'negative'}`}>
                    {val != null ? `${val >= 0 ? '+' : ''}${val.toFixed(2)}%` : 'N/A'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {coin.links && (
            <div className="detail-section">
              <h3>Links & Community</h3>
              <div className="coin-links">
                {coin.links.homepage?.[0] && (
                  <a href={coin.links.homepage[0]} target="_blank" rel="noopener noreferrer" className="coin-link">
                    Website
                  </a>
                )}
                {coin.links.blockchain_site?.[0] && (
                  <a href={coin.links.blockchain_site[0]} target="_blank" rel="noopener noreferrer" className="coin-link">
                    Explorer
                  </a>
                )}
                {coin.links.subreddit_url && (
                  <a href={coin.links.subreddit_url} target="_blank" rel="noopener noreferrer" className="coin-link">
                    Reddit
                  </a>
                )}
                {coin.links.twitter_screen_name && (
                  <a href={`https://twitter.com/${coin.links.twitter_screen_name}`} target="_blank" rel="noopener noreferrer" className="coin-link">
                    Twitter
                  </a>
                )}
                {coin.links.telegram_channel_identifier && (
                  <a href={`https://t.me/${coin.links.telegram_channel_identifier}`} target="_blank" rel="noopener noreferrer" className="coin-link">
                    Telegram
                  </a>
                )}
              </div>
              <div className="community-stats">
                {coin.community_data?.twitter_followers > 0 && (
                  <span>Twitter: {coin.community_data.twitter_followers.toLocaleString()} followers</span>
                )}
                {coin.community_data?.reddit_subscribers > 0 && (
                  <span>Reddit: {coin.community_data.reddit_subscribers.toLocaleString()} subs</span>
                )}
              </div>
            </div>
          )}
        </div>

        {coin.description?.en && (
          <div className="detail-section description-section">
            <h3>About {coin.name}</h3>
            <p className="coin-description" dangerouslySetInnerHTML={{ __html: coin.description.en.slice(0, 500) + (coin.description.en.length > 500 ? '...' : '') }} />
          </div>
        )}
      </div>
    </div>
  )
}
