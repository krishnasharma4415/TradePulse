import axios from 'axios';
import { BaseService } from './BaseService';
import { CACHE_KEYS, CACHE_TTL } from './CacheService';

// Types defined locally to avoid import issues
interface MarketTicker {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
}

interface MarketDataResponse {
  tickers: MarketTicker[];
  lastUpdated: Date;
}

export class MarketDataService extends BaseService {
  private finnhubApiKey = process.env.FINNHUB_API_KEY;
  private baseUrl = 'https://finnhub.io/api/v1';

  async getQuote(symbol: string): Promise<MarketTicker | null> {
    try {
      const cacheKey = CACHE_KEYS.MARKET_DATA(symbol);
      const cached = await this.cache.get<MarketTicker>(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: symbol.toUpperCase(),
          token: this.finnhubApiKey
        }
      });

      const data = response.data;
      
      if (!data.c) {
        return null;
      }

      const ticker: MarketTicker = {
        symbol: symbol.toUpperCase(),
        price: data.c,
        change: data.d || 0,
        changePercent: data.dp || 0,
        volume: data.v || 0,
        timestamp: new Date()
      };

      await this.cache.set(cacheKey, ticker, CACHE_TTL.MARKET_DATA);
      
      return ticker;
    } catch (error: any) {
      // Handle rate limit gracefully
      if (error.response?.status === 429) {
        this.logger.warn(`Rate limit exceeded for ${symbol}`);
        return null;
      }
      this.logger.error(`Get market quote failed for ${symbol}:`, error.message);
      return null;
    }
  }

  async getMultipleQuotes(symbols: string[]): Promise<MarketDataResponse> {
    try {
      const promises = symbols.map(symbol => this.getQuote(symbol));
      const results = await Promise.all(promises);
      
      const tickers = results.filter((ticker): ticker is MarketTicker => ticker !== null);
      
      return {
        tickers,
        lastUpdated: new Date()
      };
    } catch (error) {
      this.handleServiceError(error, 'Get multiple quotes');
      return {
        tickers: [],
        lastUpdated: new Date()
      };
    }
  }

  async getTopMovers(): Promise<{ gainers: MarketTicker[], losers: MarketTicker[] }> {
    try {
      const cacheKey = 'market:top_movers';
      const cached = await this.cache.get<{ gainers: MarketTicker[], losers: MarketTicker[] }>(cacheKey);
      
      if (cached) {
        return cached;
      }

      const popularSymbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'];
      const marketData = await this.getMultipleQuotes(popularSymbols);
      
      const sorted = marketData.tickers.sort((a: MarketTicker, b: MarketTicker) => b.changePercent - a.changePercent);
      
      const result = {
        gainers: sorted.slice(0, 5),
        losers: sorted.slice(-5).reverse()
      };

      await this.cache.set(cacheKey, result, CACHE_TTL.MARKET_DATA);
      
      return result;
    } catch (error) {
      this.handleServiceError(error, 'Get top movers');
      return { gainers: [], losers: [] };
    }
  }

  async searchSymbols(query: string): Promise<any[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/search`, {
        params: {
          q: query,
          token: this.finnhubApiKey
        }
      });

      return response.data.result || [];
    } catch (error) {
      this.handleServiceError(error, 'Search symbols');
      return [];
    }
  }
}