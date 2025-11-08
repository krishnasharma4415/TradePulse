"use client"

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MarketTicker } from '../../../../shared/types'
import { wsClient } from '@/lib/websocket'

interface LiveChartProps {
  symbol: string
  initialPrice?: number
}

interface ChartDataPoint {
  time: string
  price: number
  timestamp: number
}

const TIME_RANGES = [
  { label: '1H', minutes: 60 },
  { label: '4H', minutes: 240 },
  { label: '1D', minutes: 1440 },
  { label: '1W', minutes: 10080 },
]

export function LiveChart({ symbol, initialPrice = 0 }: LiveChartProps) {
  const [data, setData] = useState<ChartDataPoint[]>([])
  const [selectedRange, setSelectedRange] = useState(TIME_RANGES[0])
  const [currentPrice, setCurrentPrice] = useState(initialPrice)

  useEffect(() => {
    if (initialPrice > 0) {
      const now = Date.now()
      const initialData: ChartDataPoint[] = []
      
      for (let i = 59; i >= 0; i--) {
        const timestamp = now - (i * 60000)
        const variation = (Math.random() - 0.5) * 2
        const price = initialPrice + variation
        
        initialData.push({
          time: new Date(timestamp).toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          price: Math.max(0, price),
          timestamp
        })
      }
      
      setData(initialData)
      setCurrentPrice(initialPrice)
    }
  }, [initialPrice])

  useEffect(() => {
    wsClient.connect()
    wsClient.subscribe([symbol])

    const handlePriceUpdate = (message: any) => {
      if (message.data.symbol === symbol) {
        const ticker: MarketTicker = message.data
        const now = Date.now()
        
        setCurrentPrice(ticker.price)
        
        setData(prevData => {
          const newPoint: ChartDataPoint = {
            time: new Date(now).toLocaleTimeString('en-US', { 
              hour12: false, 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            price: ticker.price,
            timestamp: now
          }
          
          const maxPoints = selectedRange.minutes
          const cutoffTime = now - (selectedRange.minutes * 60000)
          
          const filteredData = prevData.filter(point => point.timestamp > cutoffTime)
          const updatedData = [...filteredData, newPoint]
          
          return updatedData.slice(-maxPoints)
        })
      }
    }

    wsClient.onPriceUpdate(handlePriceUpdate)

    return () => {
      wsClient.offPriceUpdate(handlePriceUpdate)
      wsClient.unsubscribe([symbol])
    }
  }, [symbol, selectedRange])

  const minPrice = Math.min(...data.map(d => d.price))
  const maxPrice = Math.max(...data.map(d => d.price))
  const priceChange = data.length > 1 ? data[data.length - 1].price - data[0].price : 0
  const priceChangePercent = data.length > 1 ? (priceChange / data[0].price) * 100 : 0
  const isPositive = priceChange >= 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <span>{symbol}</span>
              <Badge variant={isPositive ? 'success' : 'destructive'}>
                {isPositive ? '+' : ''}{priceChangePercent.toFixed(2)}%
              </Badge>
            </CardTitle>
            <div className="text-2xl font-bold mt-1">
              ${currentPrice.toFixed(2)}
            </div>
          </div>
          <div className="flex space-x-1">
            {TIME_RANGES.map((range) => (
              <Button
                key={range.label}
                variant={selectedRange.label === range.label ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedRange(range)}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={[minPrice * 0.999, maxPrice * 1.001]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value.toFixed(2)}`}
              />
              <Tooltip 
                formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke={isPositive ? '#16a34a' : '#dc2626'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}