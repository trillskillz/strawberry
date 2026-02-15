import React, { useState, useRef, useEffect } from 'react'
import { useSearch } from '../hooks/useCrypto'

export default function SearchBar({ onSelect }) {
  const { query, setQuery, results, loading } = useSearch()
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (coin) => {
    onSelect(coin.id)
    setQuery('')
    setIsOpen(false)
  }

  return (
    <div className="search-bar" ref={wrapperRef}>
      <input
        type="text"
        placeholder="Search coins..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setIsOpen(true)
        }}
        onFocus={() => results.length > 0 && setIsOpen(true)}
      />
      {loading && <span className="search-spinner" />}
      {isOpen && results.length > 0 && (
        <div className="search-dropdown">
          {results.map((coin) => (
            <button
              key={coin.id}
              className="search-result"
              onClick={() => handleSelect(coin)}
            >
              <img src={coin.thumb} alt="" width={20} height={20} />
              <span className="search-result-name">{coin.name}</span>
              <span className="search-result-symbol">{coin.symbol.toUpperCase()}</span>
              {coin.marketCapRank && (
                <span className="search-result-rank">#{coin.marketCapRank}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
