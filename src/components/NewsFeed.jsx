import React, { useState, useEffect } from 'react'

// Curated list of crypto news sources with RSS-to-JSON proxies
// In production, you'd connect to a real news API (CryptoPanic, NewsAPI, etc.)
const NEWS_SOURCES = [
  { name: 'CoinDesk', url: 'https://www.coindesk.com', category: 'News' },
  { name: 'CoinTelegraph', url: 'https://cointelegraph.com', category: 'News' },
  { name: 'The Block', url: 'https://www.theblock.co', category: 'News' },
  { name: 'Decrypt', url: 'https://decrypt.co', category: 'News' },
  { name: 'DeFi Llama', url: 'https://defillama.com', category: 'Data' },
  { name: 'CoinGecko', url: 'https://www.coingecko.com', category: 'Data' },
  { name: 'Dune Analytics', url: 'https://dune.com', category: 'Data' },
  { name: 'Etherscan', url: 'https://etherscan.io', category: 'Explorer' },
  { name: 'Solscan', url: 'https://solscan.io', category: 'Explorer' },
  { name: 'DEXScreener', url: 'https://dexscreener.com', category: 'DEX' },
  { name: 'DEXTools', url: 'https://www.dextools.io', category: 'DEX' },
  { name: 'Birdeye', url: 'https://birdeye.so', category: 'DEX' },
]

const MEME_RESEARCH_TIPS = [
  {
    title: 'Check the Liquidity',
    content: 'Always verify liquidity pool depth before investing in meme coins. Low liquidity means high slippage and potential rug pull risk. Look for locked liquidity on tools like DEXScreener.',
    category: 'Safety',
  },
  {
    title: 'Volume/Market Cap Ratio',
    content: 'A high volume-to-market-cap ratio (>20%) indicates strong trading interest. This can signal either genuine momentum or wash trading — investigate further.',
    category: 'Analysis',
  },
  {
    title: 'Smart Money Tracking',
    content: 'Use on-chain analysis tools to track what wallets with historically successful trades are buying. Tools like Arkham, Nansen, and Lookonchain can help.',
    category: 'Strategy',
  },
  {
    title: 'Social Signal Verification',
    content: 'Cross-reference social buzz across Twitter, Telegram, and Reddit. Organic growth across multiple platforms is healthier than single-platform spikes.',
    category: 'Analysis',
  },
  {
    title: 'Token Contract Audit',
    content: 'Before investing, check if the token contract has been audited. Look for renounced ownership, no mint functions, and transparent tax structures.',
    category: 'Safety',
  },
  {
    title: 'Holder Distribution',
    content: 'Check top holder concentration on block explorers. If top 10 wallets hold >50% of supply (excluding contracts), exercise caution — selling pressure risk is high.',
    category: 'Analysis',
  },
  {
    title: 'Market Cycle Awareness',
    content: 'Meme coins tend to follow cyclical patterns. They pump hardest during bull market euphoria phases and crash hardest during corrections. Know where we are in the cycle.',
    category: 'Strategy',
  },
  {
    title: 'Entry & Exit Planning',
    content: 'Set clear entry/exit targets before buying. Meme coins can lose 80%+ in hours. Taking profits on the way up is essential — greed is the biggest risk.',
    category: 'Strategy',
  },
]

export default function NewsFeed() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [activeTipIndex, setActiveTipIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTipIndex((prev) => (prev + 1) % MEME_RESEARCH_TIPS.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  const categories = ['all', ...new Set(NEWS_SOURCES.map((s) => s.category))]
  const filteredSources =
    activeCategory === 'all'
      ? NEWS_SOURCES
      : NEWS_SOURCES.filter((s) => s.category === activeCategory)

  const currentTip = MEME_RESEARCH_TIPS[activeTipIndex]

  return (
    <div className="news-feed">
      <section className="section">
        <h2 className="section-title">Research Tip</h2>
        <div className="research-tip">
          <div className="tip-header">
            <span className={`tip-category cat-${currentTip.category.toLowerCase()}`}>
              {currentTip.category}
            </span>
            <h3>{currentTip.title}</h3>
          </div>
          <p>{currentTip.content}</p>
          <div className="tip-dots">
            {MEME_RESEARCH_TIPS.map((_, i) => (
              <button
                key={i}
                className={`tip-dot ${i === activeTipIndex ? 'active' : ''}`}
                onClick={() => setActiveTipIndex(i)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Research Resources</h2>
        <p className="section-description">
          Essential tools and news sources for meme coin research. Bookmark these for your daily research routine.
        </p>
        <div className="category-filter">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
        <div className="resources-grid">
          {filteredSources.map((source) => (
            <a
              key={source.name}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="resource-card"
            >
              <span className="resource-name">{source.name}</span>
              <span className={`resource-category cat-${source.category.toLowerCase()}`}>
                {source.category}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">All Research Tips</h2>
        <div className="tips-grid">
          {MEME_RESEARCH_TIPS.map((tip, i) => (
            <div key={i} className="tip-card">
              <span className={`tip-category cat-${tip.category.toLowerCase()}`}>
                {tip.category}
              </span>
              <h4>{tip.title}</h4>
              <p>{tip.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
