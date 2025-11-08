import { render, screen } from '@testing-library/react'
import { MarketTicker } from '@/components/dashboard/MarketTicker'

const mockTicker = {
  symbol: 'AAPL',
  price: 150.00,
  change: 2.50,
  changePercent: 1.69,
  volume: 1000000,
  timestamp: new Date()
}

jest.mock('@/lib/websocket', () => ({
  wsClient: {
    connect: jest.fn(),
    subscribe: jest.fn(),
    unsubscribe: jest.fn(),
    onPriceUpdate: jest.fn(),
    offPriceUpdate: jest.fn(),
  }
}))

describe('MarketTicker', () => {
  it('renders ticker symbol', () => {
    render(<MarketTicker ticker={mockTicker} />)
    expect(screen.getByText('AAPL')).toBeInTheDocument()
  })

  it('displays price correctly', () => {
    render(<MarketTicker ticker={mockTicker} />)
    expect(screen.getByText('$150.00')).toBeInTheDocument()
  })

  it('shows positive change with green color', () => {
    render(<MarketTicker ticker={mockTicker} />)
    const changeElement = screen.getByText('+$2.50')
    expect(changeElement).toHaveClass('text-green-600')
  })

  it('displays volume', () => {
    render(<MarketTicker ticker={mockTicker} />)
    expect(screen.getByText(/Vol: 1,000,000/)).toBeInTheDocument()
  })
})