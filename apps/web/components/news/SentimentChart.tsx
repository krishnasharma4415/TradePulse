"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { NewsArticle } from '../../../../shared/types'

interface SentimentChartProps {
  articles: NewsArticle[]
  symbol?: string
}

export function SentimentChart({ articles, symbol }: SentimentChartProps) {
  const sentimentCounts = articles.reduce((acc, article) => {
    const sentiment = article.sentiment || 'neutral'
    acc[sentiment] = (acc[sentiment] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const data = [
    { name: 'Positive', value: sentimentCounts.positive || 0, color: '#16a34a' },
    { name: 'Neutral', value: sentimentCounts.neutral || 0, color: '#6b7280' },
    { name: 'Negative', value: sentimentCounts.negative || 0, color: '#dc2626' },
  ]

  const total = data.reduce((sum, item) => sum + item.value, 0)

  if (total === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            Sentiment Distribution {symbol && `- ${symbol}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">No sentiment data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Sentiment Distribution {symbol && `- ${symbol}`}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                formatter={(value: number) => [value, 'Articles']}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 grid grid-cols-3 gap-4">
          {data.map((item) => (
            <div key={item.name} className="text-center">
              <div className="text-2xl font-bold" style={{ color: item.color }}>
                {item.value}
              </div>
              <div className="text-sm text-muted-foreground">
                {item.name}
              </div>
              <div className="text-xs text-muted-foreground">
                {total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}%
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}