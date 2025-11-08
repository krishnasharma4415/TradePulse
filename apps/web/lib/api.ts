import { ApiResponse, MarketTicker, MarketDataResponse, Portfolio, PortfolioSummary } from '../../../shared/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'

class ApiClient {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  setToken(token: string) {
    this.token = token
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    token?: string
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    // Use provided token or fallback to instance token
    const authToken = token || this.token
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`
    }
    
    const config: RequestInit = {
      headers,
      ...options,
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed')
      }
      
      return data
    } catch (error) {
      console.error('API request error:', error)
      throw error
    }
  }

  async getQuote(symbol: string): Promise<MarketTicker> {
    const response = await this.request<MarketTicker>(`/api/market/quote/${symbol}`)
    return response.data!
  }

  async getMultipleQuotes(symbols: string[]): Promise<MarketDataResponse> {
    const symbolsParam = symbols.join(',')
    const response = await this.request<MarketDataResponse>(`/api/market/quotes?symbols=${symbolsParam}`)
    return response.data!
  }

  async getTopMovers(): Promise<{ gainers: MarketTicker[], losers: MarketTicker[] }> {
    const response = await this.request<{ gainers: MarketTicker[], losers: MarketTicker[] }>('/api/market/movers')
    return response.data!
  }

  async searchSymbols(query: string): Promise<any[]> {
    const response = await this.request<any[]>(`/api/market/search?q=${encodeURIComponent(query)}`)
    return response.data!
  }

  async getPortfolio(token?: string): Promise<PortfolioSummary> {
    const response = await this.request<PortfolioSummary>('/api/portfolio', {}, token)
    return response.data!
  }

  async addHolding(symbol: string, quantity: number, buyPrice: number, token?: string): Promise<Portfolio> {
    const response = await this.request<Portfolio>('/api/portfolio', {
      method: 'POST',
      body: JSON.stringify({ symbol, quantity, buyPrice })
    }, token)
    return response.data!
  }

  async updateHolding(id: string, quantity: number, buyPrice: number, token?: string): Promise<Portfolio> {
    const response = await this.request<Portfolio>(`/api/portfolio/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity, buyPrice })
    }, token)
    return response.data!
  }

  async deleteHolding(id: string, token?: string): Promise<void> {
    await this.request(`/api/portfolio/${id}`, {
      method: 'DELETE'
    }, token)
  }

  async getNews(page: number = 1, pageSize: number = 20): Promise<any[]> {
    const response = await this.request<any[]>(`/api/news?page=${page}&pageSize=${pageSize}`)
    return response.data!
  }

  async getNewsForSymbol(symbol: string): Promise<any[]> {
    const response = await this.request<any[]>(`/api/news/symbol/${symbol}`)
    return response.data!
  }

  async getNewsWithSentiment(page: number = 1, pageSize: number = 10): Promise<any[]> {
    const response = await this.request<any[]>(`/api/news/sentiment?page=${page}&pageSize=${pageSize}`)
    return response.data!
  }

  async analyzeSentiment(text: string): Promise<any> {
    const response = await this.request<any>('/api/news/sentiment', {
      method: 'POST',
      body: JSON.stringify({ text })
    })
    return response.data!
  }
}

export const apiClient = new ApiClient(API_BASE_URL)