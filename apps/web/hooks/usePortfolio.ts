"use client"

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { PortfolioSummary, Portfolio, WebSocketMessage, MarketTicker } from '../../../shared/types'
import { apiClient } from '@/lib/api'
import { wsClient } from '@/lib/websocket'

interface UsePortfolioReturn {
  portfolio: PortfolioSummary | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  addHolding: (symbol: string, quantity: number, buyPrice: number) => Promise<void>
  updateHolding: (id: string, quantity: number, buyPrice: number) => Promise<void>
  deleteHolding: (id: string) => Promise<void>
}

export function usePortfolio(): UsePortfolioReturn {
  const { data: session } = useSession()
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPortfolio = useCallback(async () => {
    if (!session?.user) return

    try {
      setError(null)
      const token = (session as any).accessToken
      
      if (!token) {
        console.warn('No access token in session. Please log out and log back in.')
        setError('Authentication required. Please log out and log back in.')
        setLoading(false)
        return
      }
      
      const data = await apiClient.getPortfolio(token)
      setPortfolio(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch portfolio')
    } finally {
      setLoading(false)
    }
  }, [session])

  const updatePortfolioWithMarketData = useCallback((ticker: MarketTicker) => {
    setPortfolio(prevPortfolio => {
      if (!prevPortfolio) return null

      const updatedHoldings = prevPortfolio.holdings.map(holding => {
        if (holding.symbol === ticker.symbol) {
          return {
            ...holding,
            currentPrice: ticker.price
          }
        }
        return holding
      })

      const totalValue = updatedHoldings.reduce((sum, holding) => {
        const currentPrice = holding.currentPrice || holding.buyPrice
        return sum + (currentPrice * holding.quantity)
      }, 0)

      const totalCost = updatedHoldings.reduce((sum, holding) => {
        return sum + (holding.buyPrice * holding.quantity)
      }, 0)

      const totalGainLoss = totalValue - totalCost
      const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0

      return {
        ...prevPortfolio,
        holdings: updatedHoldings,
        totalValue,
        totalGainLoss,
        totalGainLossPercent
      }
    })
  }, [])

  useEffect(() => {
    if (session?.user) {
      fetchPortfolio()
    }
  }, [session, fetchPortfolio])

  useEffect(() => {
    if (!portfolio || portfolio.holdings.length === 0) return

    const symbols = portfolio.holdings.map(h => h.symbol)
    
    wsClient.connect()
    wsClient.subscribe(symbols)

    const handlePriceUpdate = (message: WebSocketMessage) => {
      if (message.type === 'PRICE_UPDATE') {
        const ticker = message.data as MarketTicker
        updatePortfolioWithMarketData(ticker)
      }
    }

    wsClient.onPriceUpdate(handlePriceUpdate)

    return () => {
      wsClient.offPriceUpdate(handlePriceUpdate)
      wsClient.unsubscribe(symbols)
    }
  }, [portfolio, updatePortfolioWithMarketData])

  const addHolding = async (symbol: string, quantity: number, buyPrice: number) => {
    const token = (session as any).accessToken
    await apiClient.addHolding(symbol, quantity, buyPrice, token)
    await fetchPortfolio()
  }

  const updateHolding = async (id: string, quantity: number, buyPrice: number) => {
    const token = (session as any).accessToken
    await apiClient.updateHolding(id, quantity, buyPrice, token)
    await fetchPortfolio()
  }

  const deleteHolding = async (id: string) => {
    const token = (session as any).accessToken
    await apiClient.deleteHolding(id, token)
    await fetchPortfolio()
  }

  return {
    portfolio,
    loading,
    error,
    refetch: fetchPortfolio,
    addHolding,
    updateHolding,
    deleteHolding
  }
}