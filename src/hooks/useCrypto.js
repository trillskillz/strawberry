import { useState, useEffect, useCallback } from 'react'
import {
  fetchTrendingCoins,
  fetchMemeCoins,
  fetchSmallCapCoins,
  fetchCoinDetail,
  fetchCoinChart,
  searchCoins,
  fetchGlobalData,
} from '../api/coingecko'

function useAsync(asyncFn, deps = [], immediate = true) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await asyncFn(...args)
      setData(result)
      return result
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => {
    if (immediate) execute()
  }, [execute, immediate])

  return { data, loading, error, execute, setData }
}

export function useTrending() {
  return useAsync(fetchTrendingCoins)
}

export function useMemeCoins(page = 1) {
  return useAsync(() => fetchMemeCoins(page), [page])
}

export function useSmallCaps(page = 1) {
  return useAsync(() => fetchSmallCapCoins(page), [page])
}

export function useCoinDetail(coinId) {
  return useAsync(() => fetchCoinDetail(coinId), [coinId], !!coinId)
}

export function useCoinChart(coinId, days = 7) {
  return useAsync(() => fetchCoinChart(coinId, days), [coinId, days], !!coinId)
}

export function useSearch() {
  const [query, setQuery] = useState('')
  const { data, loading, error, execute } = useAsync(
    () => searchCoins(query),
    [query],
    false
  )

  useEffect(() => {
    if (query.length >= 2) {
      const timer = setTimeout(() => execute(), 300)
      return () => clearTimeout(timer)
    }
  }, [query, execute])

  return { query, setQuery, results: data || [], loading, error }
}

export function useGlobalData() {
  return useAsync(fetchGlobalData)
}
