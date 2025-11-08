"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { NewsArticle } from '../../../../shared/types'

interface SentimentTrendProps {
  articles: NewsArticle[]
  symbol?: string
}

export function SentimentTrend({ articles, symbol }: SentimentTrendProps) {
  const sortedArticles = [...articles].sort((a, b) => 
    new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  )

  const trendData = sortedArticles.reduce((acc, article) => {
    const date = new Date(article.publishedAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
    
    if (!acc[date]) {
      acc[date] = { date, positive: 0, neutral: 0, negative: 0, total: 0 }
    }
    
    const sentiment = article.sentiment || 'neutral'
    acc[date][sentiment]++
    acc[date].total++
    
    return acc
  }, {} as Record<string, any>)

  const data = Object.values(trendData).map((item: any) => ({
    date: item.date,
    positive: item.total > 0 ? (item.positive / item.total) * 100 : 0,
    neutral: item.total > 0 ? (item.neutral / item.total) * 100 : 0,
    negative: item.total > 0 ? (item.negative / item.total) * 100 : 0,
  }))

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            Sentiment Trend {symbol && `- ${symbol}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">No trend data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Sentiment Trend Over Time {symbol && `- ${symbol}`}
        </CardTitle>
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
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                formatter={(value: number) => [`${value.toFixed(1)}%`, '']}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="positive" 
                stroke="#16a34a" 
                strokeWidth={2}
                dot={false}
                name="Positive"
              />
              <Line 
                type="monotone" 
                dataKey="neutral" 
                stroke="#6b7280" 
                strokeWidth={2}
                dot={false}
                name="Neutral"
              />
              <Line 
                type="monotone" 
                dataKey="negative" 
                stroke="#dc2626" 
                strokeWidth={2}
                dot={false}
                name="Negative"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}