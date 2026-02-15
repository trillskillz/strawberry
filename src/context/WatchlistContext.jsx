import React, { createContext, useContext, useState, useEffect } from 'react'

const WatchlistContext = createContext()

const STORAGE_KEY = 'memescope_watchlist'

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist))
  }, [watchlist])

  const addToWatchlist = (coin) => {
    setWatchlist((prev) => {
      if (prev.some((c) => c.id === coin.id)) return prev
      return [...prev, { id: coin.id, name: coin.name, symbol: coin.symbol, thumb: coin.thumb || coin.image }]
    })
  }

  const removeFromWatchlist = (coinId) => {
    setWatchlist((prev) => prev.filter((c) => c.id !== coinId))
  }

  const isWatched = (coinId) => watchlist.some((c) => c.id === coinId)

  return (
    <WatchlistContext.Provider value={{ watchlist, addToWatchlist, removeFromWatchlist, isWatched }}>
      {children}
    </WatchlistContext.Provider>
  )
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext)
  if (!ctx) throw new Error('useWatchlist must be used within WatchlistProvider')
  return ctx
}
