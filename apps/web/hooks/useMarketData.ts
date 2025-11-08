"use client"

import { useState, useEffect } from 'react'
import { MarketTicker, MarketDataResponse } from '../../../shared/types'
import { apiClient } from '@/lib/api'

interface UseMarketDataOptions {
  symbols: string[]
  refreshInterval?: number
}

interface UseMarketDataReturn {
  data: MarketTicker[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useMarketData({ symbols, refreshInterval = 10000 }: UseMarketDataOptions): UseMarketDataReturn {
  const [data, setData] = useState<MarketTicker[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setError(null)
      const response = await apiClient.getMultipleQuotes(symbols)
      setData(response.tickers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (symbols.length === 0) return

    fetchData()
    
    const interval = setInterval(fetchData, refreshInterval)
    return () => clearInterval(interval)
  }, [symbols.join(','), refreshInterval])

  return {
    data,
    loading,
    error,
    refetch: fetchData
  }
}