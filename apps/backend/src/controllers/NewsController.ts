import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
import { NewsService } from '../services/NewsService';
import { SentimentService } from '../services/SentimentService';

export class NewsController extends BaseController {
  private newsService = new NewsService();
  private sentimentService = new SentimentService();

  getNews = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    
    if (pageSize > 100) {
      return this.handleError(next, 400, 'Page size cannot exceed 100');
    }

    const articles = await this.newsService.getFinancialNews(page, pageSize);
    this.handleSuccess(res, articles);
  });

  getNewsForSymbol = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbol } = req.params;
    
    if (!symbol) {
      return this.handleError(next, 400, 'Symbol is required');
    }

    const articles = await this.newsService.getNewsForSymbol(symbol);
    this.handleSuccess(res, articles);
  });

  analyzeSentiment = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      return this.handleError(next, 400, 'Text is required for sentiment analysis');
    }

    if (text.length > 5000) {
      return this.handleError(next, 400, 'Text too long for analysis');
    }

    const sentiment = await this.sentimentService.analyzeSentiment(text);
    this.handleSuccess(res, sentiment);
  });

  getNewsWithSentiment = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize as string) || 10, 20);
    
    const articles = await this.newsService.getFinancialNews(page, pageSize);
    
    const sentimentPromises = articles.map(article => 
      this.sentimentService.analyzeSentiment(article.title + ' ' + article.summary)
    );
    
    const sentiments = await Promise.all(sentimentPromises);
    
    const enrichedArticles = articles.map((article, index) => ({
      ...article,
      sentiment: sentiments[index].sentiment,
      sentimentScore: sentiments[index].score
    }));

    this.handleSuccess(res, enrichedArticles);
  });
}