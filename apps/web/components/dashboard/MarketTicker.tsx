"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MarketTicker as MarketTickerType } from '../../../../shared/types'
import { wsClient } from '@/lib/websocket'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface MarketTickerProps {
  ticker: MarketTickerType
}

export function MarketTicker({ ticker: initialTicker }: MarketTickerProps) {
  const [ticker, setTicker] = useState(initialTicker)

  useEffect(() => {
    wsClient.connect()
    wsClient.subscribe([ticker.symbol])

    const handlePriceUpdate = (message: any) => {
      if (message.data.symbol === ticker.symbol) {
        setTicker(message.data)
      }
    }

    wsClient.onPriceUpdate(handlePriceUpdate)

    return () => {
      wsClient.offPriceUpdate(handlePriceUpdate)
      wsClient.unsubscribe([ticker.symbol])
    }
  }, [ticker.symbol])

  const isPositive = ticker.change >= 0
  const changeColor = isPositive ? 'text-green-600' : 'text-red-600'
  const bgColor = isPositive ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'

  return (
    <Card className={`transition-colors ${bgColor}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{ticker.symbol}</CardTitle>
        {isPositive ? (
          <TrendingUp className="h-4 w-4 text-green-600" />
        ) : (
          <TrendingDown className="h-4 w-4 text-red-600" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">${ticker.price.toFixed(2)}</div>
        <div className={`flex items-center space-x-2 text-xs ${changeColor}`}>
          <span>{isPositive ? '+' : ''}${ticker.change.toFixed(2)}</span>
          <Badge variant={isPositive ? 'success' : 'destructive'} className="text-xs">
            {isPositive ? '+' : ''}{ticker.changePercent.toFixed(2)}%
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Vol: {ticker.volume.toLocaleString()}
        </p>
      </CardContent>
    </Card>
  )
}