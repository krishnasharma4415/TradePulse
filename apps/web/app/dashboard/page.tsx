"use client"

import { useState, useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { MarketTicker } from '@/components/dashboard/MarketTicker'
import { GainersLosers } from '@/components/dashboard/GainersLosers'
import { LiveChart } from '@/components/dashboard/LiveChart'
import { MarketDataTable } from '@/components/dashboard/MarketDataTable'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { MarketTicker as MarketTickerType } from '../../../../shared/types'
import { apiClient } from '@/lib/api'

const POPULAR_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META']

export default function DashboardPage() {
  const [tickers, setTickers] = useState<MarketTickerType[]>([])
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const data = await apiClient.getMultipleQuotes(POPULAR_SYMBOLS)
        setTickers(data.tickers)
      } catch (error) {
        console.error('Failed to fetch market data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMarketData()
    const interval = setInterval(fetchMarketData, 10000)
    return () => clearInterval(interval)
  }, [])

  const selectedTicker = tickers.find(t => t.symbol === selectedSymbol)

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Market Dashboard</h1>
            <p className="text-muted-foreground">
              Real-time market data and analytics
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <>
              <div>
                <h2 className="text-xl font-semibold mb-4">Popular Stocks</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {tickers.map((ticker) => (
                    <div key={ticker.symbol} onClick={() => setSelectedSymbol(ticker.symbol)} className="cursor-pointer">
                      <MarketTicker ticker={ticker} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Live Chart - {selectedSymbol}</h2>
                <LiveChart 
                  symbol={selectedSymbol} 
                  initialPrice={selectedTicker?.price || 0}
                />
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Market Movers</h2>
                <GainersLosers />
              </div>

              <div>
                <MarketDataTable />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}