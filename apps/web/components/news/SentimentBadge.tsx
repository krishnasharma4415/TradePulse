import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface SentimentBadgeProps {
  sentiment: 'positive' | 'negative' | 'neutral'
  score?: number
  showIcon?: boolean
}

export function SentimentBadge({ sentiment, score, showIcon = true }: SentimentBadgeProps) {
  const getVariant = () => {
    switch (sentiment) {
      case 'positive':
        return 'success'
      case 'negative':
        return 'destructive'
      default:
        return 'secondary'
    }
  }

  const getIcon = () => {
    switch (sentiment) {
      case 'positive':
        return <TrendingUp className="h-3 w-3" />
      case 'negative':
        return <TrendingDown className="h-3 w-3" />
      default:
        return <Minus className="h-3 w-3" />
    }
  }

  const getLabel = () => {
    const label = sentiment.charAt(0).toUpperCase() + sentiment.slice(1)
    return score ? `${label} (${(score * 100).toFixed(0)}%)` : label
  }

  return (
    <Badge variant={getVariant()} className="flex items-center space-x-1">
      {showIcon && getIcon()}
      <span>{getLabel()}</span>
    </Badge>
  )
}