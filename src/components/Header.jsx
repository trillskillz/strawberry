import React from 'react'
import SearchBar from './SearchBar'

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'memecoins', label: 'Meme Coins' },
  { id: 'sentiment', label: 'Sentiment' },
  { id: 'news', label: 'News' },
  { id: 'watchlist', label: 'Watchlist' },
]

export default function Header({ activeTab, onTabChange, onCoinSelect }) {
  return (
    <header className="header">
      <div className="header-top">
        <div className="logo">
          <span className="logo-icon">&#x1F50D;</span>
          <h1>MemeScope</h1>
          <span className="logo-tagline">Meme Coin Research</span>
        </div>
        <SearchBar onSelect={onCoinSelect} />
      </div>
      <nav className="nav-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  )
}
