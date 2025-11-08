"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { MarketTicker } from '../../../../shared/types'
import { apiClient } from '@/lib/api'
import { wsClient } from '@/lib/websocket'
import { Search, TrendingUp, TrendingDown } from 'lucide-react'

const DEFAULT_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX']

export function MarketDataTable() {
  const [tickers, setTickers] = useState<MarketTicker[]>([])
  const [filteredTickers, setFilteredTickers] = useState<MarketTicker[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const data = await apiClient.getMultipleQuotes(DEFAULT_SYMBOLS)
        setTickers(data.tickers)
        setFilteredTickers(data.tickers)
      } catch (error) {
        console.error('Failed to fetch market data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMarketData()
  }, [])

  useEffect(() => {
    wsClient.connect()
    wsClient.subscribe(DEFAULT_SYMBOLS)

    const handlePriceUpdate = (message: any) => {
      const updatedTicker: MarketTicker = message.data
      
      setTickers(prevTickers => 
        prevTickers.map(ticker => 
          ticker.symbol === updatedTicker.symbol ? updatedTicker : ticker
        )
      )
    }

    wsClient.onPriceUpdate(handlePriceUpdate)

    return () => {
      wsClient.offPriceUpdate(handlePriceUpdate)
      wsClient.unsubscribe(DEFAULT_SYMBOLS)
    }
  }, [])

  useEffect(() => {
    const filtered = tickers.filter(ticker =>
      ticker.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    )
    setFilteredTickers(filtered)
  }, [searchQuery, tickers])

  const sortedTickers = [...filteredTickers].sort((a, b) => b.changePercent - a.changePercent)

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Data</CardTitle>
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search symbols..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Change</TableHead>
              <TableHead className="text-right">Change %</TableHead>
              <TableHead className="text-right">Volume</TableHead>
              <TableHead className="text-right">Trend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTickers.map((ticker) => {
              const isPositive = ticker.change >= 0
              const changeColor = isPositive ? 'text-green-600' : 'text-red-600'
              
              return (
                <TableRow key={ticker.symbol}>
                  <TableCell className="font-medium">{ticker.symbol}</TableCell>
                  <TableCell className="text-right font-mono">
                    ${ticker.price.toFixed(2)}
                  </TableCell>
                  <TableCell className={`text-right font-mono ${changeColor}`}>
                    {isPositive ? '+' : ''}${ticker.change.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={isPositive ? 'success' : 'destructive'}>
                      {isPositive ? '+' : ''}{ticker.changePercent.toFixed(2)}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-muted-foreground">
                    {ticker.volume.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {isPositive ? (
                      <TrendingUp className="h-4 w-4 text-green-600 ml-auto" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600 ml-auto" />
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}