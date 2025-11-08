import { BaseService } from './BaseService';
import { MarketDataService } from './MarketDataService';
import { CACHE_KEYS, CACHE_TTL } from './CacheService';

// Types defined locally to avoid import issues
interface Portfolio {
  id: string;
  userId: string;
  symbol: string;
  quantity: number;
  buyPrice: number;
  currentPrice?: number;
  createdAt: Date;
}

interface PortfolioSummary {
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  holdings: Portfolio[];
}

export class PortfolioService extends BaseService {
  private marketDataService = new MarketDataService();

  async getUserPortfolio(userId: string): Promise<PortfolioSummary> {
    try {
      const cacheKey = CACHE_KEYS.PORTFOLIO(userId);
      const cached = await this.cache.get<PortfolioSummary>(cacheKey);
      
      if (cached) {
        return cached;
      }

      const holdings = await this.db.portfolio.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });

      const symbols = holdings.map(h => h.symbol);
      const marketData = await this.marketDataService.getMultipleQuotes(symbols);
      
      const enrichedHoldings: Portfolio[] = holdings.map(holding => {
        const currentPrice = marketData.tickers.find(t => t.symbol === holding.symbol)?.price || holding.buyPrice;
        return {
          ...holding,
          currentPrice
        };
      });

      const totalValue = enrichedHoldings.reduce((sum, holding) => {
        return sum + (holding.currentPrice! * holding.quantity);
      }, 0);

      const totalCost = enrichedHoldings.reduce((sum, holding) => {
        return sum + (holding.buyPrice * holding.quantity);
      }, 0);

      const totalGainLoss = totalValue - totalCost;
      const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

      const summary: PortfolioSummary = {
        totalValue,
        totalGainLoss,
        totalGainLossPercent,
        holdings: enrichedHoldings
      };

      await this.cache.set(cacheKey, summary, CACHE_TTL.PORTFOLIO);
      
      return summary;
    } catch (error) {
      this.handleServiceError(error, 'Get user portfolio');
      return {
        totalValue: 0,
        totalGainLoss: 0,
        totalGainLossPercent: 0,
        holdings: []
      };
    }
  }

  async addHolding(userId: string, symbol: string, quantity: number, buyPrice: number): Promise<Portfolio> {
    try {
      const existingHolding = await this.db.portfolio.findUnique({
        where: {
          userId_symbol: {
            userId,
            symbol: symbol.toUpperCase()
          }
        }
      });

      let holding;

      if (existingHolding) {
        const newQuantity = existingHolding.quantity + quantity;
        const newAvgPrice = ((existingHolding.buyPrice * existingHolding.quantity) + (buyPrice * quantity)) / newQuantity;
        
        holding = await this.db.portfolio.update({
          where: { id: existingHolding.id },
          data: {
            quantity: newQuantity,
            buyPrice: newAvgPrice
          }
        });
      } else {
        holding = await this.db.portfolio.create({
          data: {
            userId,
            symbol: symbol.toUpperCase(),
            quantity,
            buyPrice
          }
        });
      }

      await this.cache.del(CACHE_KEYS.PORTFOLIO(userId));
      
      return holding;
    } catch (error) {
      this.handleServiceError(error, 'Add portfolio holding');
      throw error;
    }
  }

  async updateHolding(userId: string, holdingId: string, quantity: number, buyPrice: number): Promise<Portfolio> {
    try {
      const holding = await this.db.portfolio.findFirst({
        where: {
          id: holdingId,
          userId
        }
      });

      if (!holding) {
        throw new Error('Holding not found');
      }

      const updatedHolding = await this.db.portfolio.update({
        where: { id: holdingId },
        data: { quantity, buyPrice }
      });

      await this.cache.del(CACHE_KEYS.PORTFOLIO(userId));
      
      return updatedHolding;
    } catch (error) {
      this.handleServiceError(error, 'Update portfolio holding');
      throw error;
    }
  }

  async removeHolding(userId: string, holdingId: string): Promise<void> {
    try {
      const holding = await this.db.portfolio.findFirst({
        where: {
          id: holdingId,
          userId
        }
      });

      if (!holding) {
        throw new Error('Holding not found');
      }

      await this.db.portfolio.delete({
        where: { id: holdingId }
      });

      await this.cache.del(CACHE_KEYS.PORTFOLIO(userId));
    } catch (error) {
      this.handleServiceError(error, 'Remove portfolio holding');
      throw error;
    }
  }
}