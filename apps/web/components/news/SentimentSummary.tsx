"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { NewsArticle } from '../../../../shared/types'
import { TrendingUp, TrendingDown, Minus, Newspaper } from 'lucide-react'

interface SentimentSummaryProps {
  articles: NewsArticle[]
}

export function SentimentSummary({ articles }: SentimentSummaryProps) {
  const sentimentCounts = articles.reduce((acc, article) => {
    const sentiment = article.sentiment || 'neutral'
    acc[sentiment] = (acc[sentiment] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const positive = sentimentCounts.positive || 0
  const neutral = sentimentCounts.neutral || 0
  const negative = sentimentCounts.negative || 0
  const total = articles.length

  const averageScore = articles.reduce((sum, article) => {
    return sum + (article.sentimentScore || 0.5)
  }, 0) / (total || 1)

  const overallSentiment = positive > negative ? 'positive' : negative > positive ? 'negative' : 'neutral'

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Articles</CardTitle>
          <Newspaper className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{total}</div>
          <p className="text-xs text-muted-foreground">
            News articles analyzed
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Positive</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{positive}</div>
          <p className="text-xs text-muted-foreground">
            {total > 0 ? ((positive / total) * 100).toFixed(1) : 0}% of total
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Negative</CardTitle>
          <TrendingDown className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{negative}</div>
          <p className="text-xs text-muted-foreground">
            {total > 0 ? ((negative / total) * 100).toFixed(1) : 0}% of total
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Overall Sentiment</CardTitle>
          {overallSentiment === 'positive' ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : overallSentiment === 'negative' ? (
            <TrendingDown className="h-4 w-4 text-red-600" />
          ) : (
            <Minus className="h-4 w-4 text-gray-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold capitalize ${
            overallSentiment === 'positive' ? 'text-green-600' : 
            overallSentiment === 'negative' ? 'text-red-600' : 
            'text-gray-600'
          }`}>
            {overallSentiment}
          </div>
          <p className="text-xs text-muted-foreground">
            Avg score: {(averageScore * 100).toFixed(0)}%
          </p>
        </CardContent>
      </Card>
    </div>
  )
}