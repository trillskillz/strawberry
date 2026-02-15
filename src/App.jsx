import React, { useState } from 'react'
import { WatchlistProvider } from './context/WatchlistContext'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import MemeCoinsView from './components/MemeCoinsView'
import SentimentPanel from './components/SentimentPanel'
import NewsFeed from './components/NewsFeed'
import WatchlistView from './components/WatchlistView'
import CoinDetail from './components/CoinDetail'

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedCoin, setSelectedCoin] = useState(null)

  const handleCoinSelect = (coinId) => {
    setSelectedCoin(coinId)
  }

  const handleCloseDetail = () => {
    setSelectedCoin(null)
  }

  return (
    <WatchlistProvider>
      <div className="app">
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onCoinSelect={handleCoinSelect}
        />
        <main className="main-content">
          {activeTab === 'dashboard' && <Dashboard onCoinSelect={handleCoinSelect} />}
          {activeTab === 'memecoins' && <MemeCoinsView onCoinSelect={handleCoinSelect} />}
          {activeTab === 'sentiment' && <SentimentPanel onCoinSelect={handleCoinSelect} />}
          {activeTab === 'news' && <NewsFeed />}
          {activeTab === 'watchlist' && <WatchlistView onCoinSelect={handleCoinSelect} />}
        </main>
        {selectedCoin && (
          <CoinDetail coinId={selectedCoin} onClose={handleCloseDetail} />
        )}
      </div>
    </WatchlistProvider>
  )
}
