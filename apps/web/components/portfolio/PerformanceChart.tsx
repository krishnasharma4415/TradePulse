"use client"

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Portfolio } from '../../../../shared/types'

interface PerformanceChartProps {
  holdings: Portfolio[]
}

interface PerformanceDataPoint {
  date: string
  value: number
  gainLoss: number
  timestamp: number
}

const TIME_PERIODS = [
  { label: '1D', days: 1 },
  { label: '1W', days: 7 },
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '1Y', days: 365 },
]

export function PerformanceChart({ holdings }: PerformanceChartProps) {
  const [data, setData] = useState<PerformanceDataPoint[]>([])
  const [selectedPeriod, setSelectedPeriod] = useState(TIME_PERIODS[1])

  useEffect(() => {
    if (holdings.length === 0) return

    const generatePerformanceData = () => {
      const now = Date.now()
      const points: PerformanceDataPoint[] = []
      const totalCost = holdings.reduce((sum, h) => sum + (h.buyPrice * h.quantity), 0)
      
      for (let i = selectedPeriod.days; i >= 0; i--) {
        const timestamp = now - (i * 24 * 60 * 60 * 1000)
        const date = new Date(timestamp)
        
        let totalValue = 0
        holdings.forEach(holding => {
          const currentPrice = holding.currentPrice || holding.buyPrice
          const variation = (Math.random() - 0.5) * 0.1
          const simulatedPrice = currentPrice * (1 + variation)
          totalValue += simulatedPrice * holding.quantity
        })
        
        const gainLoss = totalValue - totalCost
        
        points.push({
          date: date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
          }),
          value: totalValue,
          gainLoss,
          timestamp
        })
      }
      
      setData(points)
    }

    generatePerformanceData()
  }, [holdings, selectedPeriod])

  const currentValue = data.length > 0 ? data[data.length - 1].value : 0
  const initialValue = data.length > 0 ? data[0].value : 0
  const totalChange = currentValue - initialValue
  const totalChangePercent = initialValue > 0 ? (totalChange / initialValue) * 100 : 0
  const isPositive = totalChange >= 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Portfolio Performance</CardTitle>
            <div className="flex items-center space-x-4 mt-2">
              <div className="text-2xl font-bold">
                ${currentValue.toFixed(2)}
              </div>
              <div className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? '+' : ''}${totalChange.toFixed(2)} ({isPositive ? '+' : ''}{totalChangePercent.toFixed(2)}%)
              </div>
            </div>
          </div>
          <div className="flex space-x-1">
            {TIME_PERIODS.map((period) => (
              <Button
                key={period.label}
                variant={selectedPeriod.label === period.label ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPeriod(period)}
              >
                {period.label}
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
                dataKey="date" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <Tooltip 
                formatter={(value: number) => [`$${value.toFixed(2)}`, 'Portfolio Value']}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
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