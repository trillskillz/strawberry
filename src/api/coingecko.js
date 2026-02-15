const BASE_URL = 'https://api.coingecko.com/api/v3'

const cache = new Map()
const CACHE_TTL = 60_000 // 1 minute

async function fetchWithCache(url, ttl = CACHE_TTL) {
  const cached = cache.get(url)
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data
  }

  const res = await fetch(url)
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error('Rate limited by CoinGecko API. Please wait a moment and try again.')
    }
    throw new Error(`API error: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()
  cache.set(url, { data, timestamp: Date.now() })
  return data
}

export async function fetchTrendingCoins() {
  const data = await fetchWithCache(`${BASE_URL}/search/trending`)
  return data.coins.map((item) => ({
    id: item.item.id,
    name: item.item.name,
    symbol: item.item.symbol,
    thumb: item.item.thumb,
    large: item.item.large,
    marketCapRank: item.item.market_cap_rank,
    priceBtc: item.item.price_btc,
    score: item.item.score,
  }))
}

export async function fetchMemeCoins(page = 1, perPage = 50) {
  const url = `${BASE_URL}/coins/markets?vs_currency=usd&category=meme-token&order=volume_desc&per_page=${perPage}&page=${page}&sparkline=true&price_change_percentage=1h,24h,7d`
  return fetchWithCache(url)
}

export async function fetchSmallCapCoins(page = 1, perPage = 50) {
  const url = `${BASE_URL}/coins/markets?vs_currency=usd&order=volume_desc&per_page=${perPage}&page=${page}&sparkline=true&price_change_percentage=1h,24h,7d`
  const coins = await fetchWithCache(url)
  // Filter for small caps (market cap < $500M)
  return coins.filter((c) => c.market_cap && c.market_cap < 500_000_000)
}

export async function fetchCoinDetail(coinId) {
  const url = `${BASE_URL}/coins/${coinId}?localization=false&tickers=false&community_data=true&developer_data=true&sparkline=true`
  return fetchWithCache(url, 30_000) // 30s cache for detail
}

export async function fetchCoinChart(coinId, days = 7) {
  const url = `${BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
  return fetchWithCache(url, 120_000) // 2 min cache for charts
}

export async function searchCoins(query) {
  if (!query || query.length < 2) return []
  const url = `${BASE_URL}/search?query=${encodeURIComponent(query)}`
  const data = await fetchWithCache(url, 300_000) // 5 min cache for searches
  return data.coins.slice(0, 20).map((c) => ({
    id: c.id,
    name: c.name,
    symbol: c.symbol,
    thumb: c.thumb,
    large: c.large,
    marketCapRank: c.market_cap_rank,
  }))
}

export async function fetchGlobalData() {
  const url = `${BASE_URL}/global`
  const data = await fetchWithCache(url, 120_000)
  return data.data
}

export function clearCache() {
  cache.clear()
}
