"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Search, X } from 'lucide-react'

interface NewsFilterProps {
  onFilterChange: (filters: NewsFilters) => void
}

export interface NewsFilters {
  sentiment?: 'positive' | 'negative' | 'neutral' | null
  symbols?: string[]
  searchQuery?: string
}

export function NewsFilter({ onFilterChange }: NewsFilterProps) {
  const [sentiment, setSentiment] = useState<'positive' | 'negative' | 'neutral' | null>(null)
  const [symbols, setSymbols] = useState<string[]>([])
  const [symbolInput, setSymbolInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const handleSentimentChange = (newSentiment: 'positive' | 'negative' | 'neutral' | null) => {
    setSentiment(newSentiment)
    onFilterChange({ sentiment: newSentiment, symbols, searchQuery })
  }

  const handleAddSymbol = () => {
    if (symbolInput && !symbols.includes(symbolInput.toUpperCase())) {
      const newSymbols = [...symbols, symbolInput.toUpperCase()]
      setSymbols(newSymbols)
      setSymbolInput('')
      onFilterChange({ sentiment, symbols: newSymbols, searchQuery })
    }
  }

  const handleRemoveSymbol = (symbol: string) => {
    const newSymbols = symbols.filter(s => s !== symbol)
    setSymbols(newSymbols)
    onFilterChange({ sentiment, symbols: newSymbols, searchQuery })
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    onFilterChange({ sentiment, symbols, searchQuery: query })
  }

  const handleClearFilters = () => {
    setSentiment(null)
    setSymbols([])
    setSearchQuery('')
    onFilterChange({ sentiment: null, symbols: [], searchQuery: '' })
  }

  const hasActiveFilters = sentiment !== null || symbols.length > 0 || searchQuery !== ''

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Search</Label>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search news..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Sentiment</Label>
          <div className="flex space-x-2">
            <Button
              variant={sentiment === 'positive' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSentimentChange(sentiment === 'positive' ? null : 'positive')}
            >
              Positive
            </Button>
            <Button
              variant={sentiment === 'neutral' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSentimentChange(sentiment === 'neutral' ? null : 'neutral')}
            >
              Neutral
            </Button>
            <Button
              variant={sentiment === 'negative' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSentimentChange(sentiment === 'negative' ? null : 'negative')}
            >
              Negative
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Filter by Symbol</Label>
          <div className="flex space-x-2">
            <Input
              placeholder="AAPL"
              value={symbolInput}
              onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
              onKeyPress={(e) => e.key === 'Enter' && handleAddSymbol()}
            />
            <Button onClick={handleAddSymbol} size="sm">
              Add
            </Button>
          </div>
          {symbols.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {symbols.map((symbol) => (
                <Badge key={symbol} variant="secondary" className="cursor-pointer">
                  {symbol}
                  <X
                    className="h-3 w-3 ml-1"
                    onClick={() => handleRemoveSymbol(symbol)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}