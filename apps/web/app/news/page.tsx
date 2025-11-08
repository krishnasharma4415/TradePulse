"use client"

import { useState, useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { NewsList } from '@/components/news/NewsList'
import { NewsFilter, NewsFilters } from '@/components/news/NewsFilter'
import { SentimentSummary } from '@/components/news/SentimentSummary'
import { SentimentChart } from '@/components/news/SentimentChart'
import { SentimentTrend } from '@/components/news/SentimentTrend'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { ErrorState } from '@/components/shared/ErrorState'
import { NewsArticle } from '../../../../shared/types'
import { apiClient } from '@/lib/api'

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [filters, setFilters] = useState<NewsFilters>({})

  const fetchNews = async (page: number = 1) => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiClient.getNewsWithSentiment(page, 20)
      setArticles(data)
      setFilteredArticles(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch news')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNews(currentPage)
  }, [currentPage])

  useEffect(() => {
    let filtered = [...articles]

    if (filters.sentiment) {
      filtered = filtered.filter(article => article.sentiment === filters.sentiment)
    }

    if (filters.symbols && filters.symbols.length > 0) {
      filtered = filtered.filter(article =>
        article.symbols?.some(symbol => filters.symbols?.includes(symbol))
      )
    }

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query)
      )
    }

    setFilteredArticles(filtered)
  }, [filters, articles])

  const handleFilterChange = (newFilters: NewsFilters) => {
    setFilters(newFilters)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  if (loading && articles.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <ErrorState
            title="Failed to load news"
            description={error}
            onRetry={() => fetchNews(currentPage)}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Financial News</h1>
            <p className="text-muted-foreground">
              Latest market news with AI-powered sentiment analysis
            </p>
          </div>

          <SentimentSummary articles={filteredArticles} />

          <div className="grid gap-6 md:grid-cols-2">
            <SentimentChart articles={filteredArticles} />
            <SentimentTrend articles={filteredArticles} />
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <NewsFilter onFilterChange={handleFilterChange} />
            </div>
            
            <div className="lg:col-span-3">
              <NewsList
                articles={filteredArticles}
                loading={loading}
                onPageChange={handlePageChange}
                currentPage={currentPage}
                hasMore={articles.length >= 20}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}