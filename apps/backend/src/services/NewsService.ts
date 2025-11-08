import axios from 'axios';
import { BaseService } from './BaseService';
import { CACHE_KEYS, CACHE_TTL } from './CacheService';

// Types defined locally to avoid import issues
interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  publishedAt: Date;
  symbols: string[];
}

export class NewsService extends BaseService {
  private newsApiKey = process.env.NEWS_API_KEY;
  private newsApiUrl = 'https://newsapi.org/v2';

  async getFinancialNews(page: number = 1, pageSize: number = 20): Promise<NewsArticle[]> {
    try {
      const cacheKey = CACHE_KEYS.NEWS_FEED(page);
      const cached = await this.cache.get<NewsArticle[]>(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await axios.get(`${this.newsApiUrl}/everything`, {
        params: {
          q: 'stock market OR finance OR trading OR investment',
          language: 'en',
          sortBy: 'publishedAt',
          page,
          pageSize,
          apiKey: this.newsApiKey
        }
      });

      const articles: NewsArticle[] = response.data.articles.map((article: any) => ({
        id: this.generateId(article.url),
        title: article.title,
        summary: article.description || '',
        url: article.url,
        sentiment: 'neutral' as const,
        sentimentScore: 0,
        publishedAt: new Date(article.publishedAt),
        symbols: this.extractSymbols(article.title + ' ' + article.description)
      }));

      await this.cache.set(cacheKey, articles, CACHE_TTL.NEWS_FEED);
      
      return articles;
    } catch (error) {
      this.handleServiceError(error, 'Get financial news');
      return [];
    }
  }

  async getNewsForSymbol(symbol: string): Promise<NewsArticle[]> {
    try {
      const cacheKey = `news:symbol:${symbol}`;
      const cached = await this.cache.get<NewsArticle[]>(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await axios.get(`${this.newsApiUrl}/everything`, {
        params: {
          q: `${symbol} stock`,
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: 10,
          apiKey: this.newsApiKey
        }
      });

      const articles: NewsArticle[] = response.data.articles.map((article: any) => ({
        id: this.generateId(article.url),
        title: article.title,
        summary: article.description || '',
        url: article.url,
        sentiment: 'neutral' as const,
        sentimentScore: 0,
        publishedAt: new Date(article.publishedAt),
        symbols: [symbol.toUpperCase()]
      }));

      await this.cache.set(cacheKey, articles, CACHE_TTL.NEWS_FEED);
      
      return articles;
    } catch (error) {
      this.handleServiceError(error, 'Get news for symbol');
      return [];
    }
  }

  private generateId(url: string): string {
    return Buffer.from(url).toString('base64').slice(0, 16);
  }

  private extractSymbols(text: string): string[] {
    const symbolPattern = /\b[A-Z]{1,5}\b/g;
    const matches = text.match(symbolPattern) || [];
    const commonStocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'];
    return matches.filter(symbol => commonStocks.includes(symbol));
  }
}