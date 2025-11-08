import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
import { MarketDataService } from '../services/MarketDataService';

export class MarketController extends BaseController {
  private marketDataService = new MarketDataService();

  getQuote = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbol } = req.params;
    
    if (!symbol) {
      return this.handleError(next, 400, 'Symbol is required');
    }

    const quote = await this.marketDataService.getQuote(symbol);
    
    if (!quote) {
      return this.handleError(next, 404, 'Symbol not found');
    }

    this.handleSuccess(res, quote);
  });

  getMultipleQuotes = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbols } = req.query;
    
    if (!symbols || typeof symbols !== 'string') {
      return this.handleError(next, 400, 'Symbols query parameter is required');
    }

    const symbolArray = symbols.split(',').map(s => s.trim());
    const quotes = await this.marketDataService.getMultipleQuotes(symbolArray);

    this.handleSuccess(res, quotes);
  });

  getTopMovers = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const movers = await this.marketDataService.getTopMovers();
    this.handleSuccess(res, movers);
  });

  searchSymbols = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return this.handleError(next, 400, 'Query parameter q is required');
    }

    const results = await this.marketDataService.searchSymbols(q);
    this.handleSuccess(res, results);
  });
}