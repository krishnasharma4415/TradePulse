"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SentimentBadge } from './SentimentBadge'
import { NewsArticle } from '../../../../shared/types'
import { ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'

interface NewsListProps {
  articles: NewsArticle[]
  loading?: boolean
  onPageChange?: (page: number) => void
  currentPage?: number
  hasMore?: boolean
}

export function NewsList({ 
  articles, 
  loading = false, 
  onPageChange, 
  currentPage = 1,
  hasMore = false 
}: NewsListProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Financial News</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading news...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (articles.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Financial News</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">No news articles found.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {articles.map((article) => (
        <Card key={article.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg mb-2">{article.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {article.summary}
                </CardDescription>
              </div>
              {article.sentiment && (
                <SentimentBadge 
                  sentiment={article.sentiment} 
                  score={article.sentimentScore}
                />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  {new Date(article.publishedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
                {article.symbols && article.symbols.length > 0 && (
                  <div className="flex space-x-1">
                    {article.symbols.slice(0, 3).map((symbol) => (
                      <Badge key={symbol} variant="outline" className="text-xs">
                        {symbol}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <Button variant="ghost" size="sm" asChild>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Read More
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {onPageChange && (
        <div className="flex items-center justify-center space-x-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!hasMore}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  )
}