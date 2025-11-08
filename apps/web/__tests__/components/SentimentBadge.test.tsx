import { render, screen } from '@testing-library/react'
import { SentimentBadge } from '@/components/news/SentimentBadge'

describe('SentimentBadge', () => {
  it('renders positive sentiment', () => {
    render(<SentimentBadge sentiment="positive" />)
    expect(screen.getByText('Positive')).toBeInTheDocument()
  })

  it('renders negative sentiment', () => {
    render(<SentimentBadge sentiment="negative" />)
    expect(screen.getByText('Negative')).toBeInTheDocument()
  })

  it('renders neutral sentiment', () => {
    render(<SentimentBadge sentiment="neutral" />)
    expect(screen.getByText('Neutral')).toBeInTheDocument()
  })

  it('displays score when provided', () => {
    render(<SentimentBadge sentiment="positive" score={0.85} />)
    expect(screen.getByText('Positive (85%)')).toBeInTheDocument()
  })
})