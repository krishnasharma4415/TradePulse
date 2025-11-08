export interface MarketTicker {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
}

export interface MarketDataResponse {
  tickers: MarketTicker[];
  lastUpdated: Date;
}

export interface Portfolio {
  id: string;
  userId: string;
  symbol: string;
  quantity: number;
  buyPrice: number;
  currentPrice?: number;
  createdAt: Date;
}

export interface PortfolioSummary {
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  holdings: Portfolio[];
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  publishedAt: Date;
  symbols: string[];
}

export interface WebSocketMessage {
  type: 'PRICE_UPDATE' | 'PORTFOLIO_UPDATE' | 'NEWS_UPDATE';
  data: MarketTicker | Portfolio | NewsArticle;
  timestamp: Date;
}

export interface User {
  id: string;
  name?: string;
  email: string;
  image?: string;
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}