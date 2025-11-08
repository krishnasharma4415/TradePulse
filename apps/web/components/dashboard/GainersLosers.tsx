"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { MarketTicker } from '../../../../shared/types'
import { apiClient } from '@/lib/api'
import { TrendingUp, TrendingDown } from 'lucide-react'

export function GainersLosers() {
  const [gainers, setGainers] = useState<MarketTicker[]>([])
  const [losers, setLosers] = useState<MarketTicker[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTopMovers = async () => {
      try {
        const data = await apiClient.getTopMovers()
        setGainers(data.gainers)
        setLosers(data.losers)
      } catch (error) {
        console.error('Failed to fetch top movers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTopMovers()
    const interval = setInterval(fetchTopMovers, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>Top Gainers</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              <span>Top Losers</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  const renderTickerList = (tickers: MarketTicker[], isGainers: boolean) => (
    <div className="space-y-2">
      {tickers.map((ticker) => (
        <div key={ticker.symbol} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
          <div>
            <div className="font-medium">{ticker.symbol}</div>
            <div className="text-sm text-muted-foreground">${ticker.price.toFixed(2)}</div>
          </div>
          <div className="text-right">
            <div className={`text-sm font-medium ${isGainers ? 'text-green-600' : 'text-red-600'}`}>
              {isGainers ? '+' : ''}${ticker.change.toFixed(2)}
            </div>
            <Badge variant={isGainers ? 'success' : 'destructive'} className="text-xs">
              {isGainers ? '+' : ''}{ticker.changePercent.toFixed(2)}%
            </Badge>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <span>Top Gainers</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderTickerList(gainers, true)}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingDown className="h-5 w-5 text-red-600" />
            <span>Top Losers</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderTickerList(losers, false)}
        </CardContent>
      </Card>
    </div>
  )
}