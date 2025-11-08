import { MarketDataService } from '../../services/MarketDataService';
import { CacheService } from '../../services/CacheService';

jest.mock('../../services/CacheService');
jest.mock('axios');

const mockCacheService = CacheService as jest.Mocked<typeof CacheService>;

describe('MarketDataService', () => {
  let marketDataService: MarketDataService;

  beforeEach(() => {
    marketDataService = new MarketDataService();
    jest.clearAllMocks();
  });

  describe('getQuote', () => {
    it('should return cached quote if available', async () => {
      const mockQuote = {
        symbol: 'AAPL',
        price: 150.00,
        change: 2.50,
        changePercent: 1.69,
        volume: 1000000,
        timestamp: new Date()
      };

      mockCacheService.get.mockResolvedValue(mockQuote);

      const result = await marketDataService.getQuote('AAPL');

      expect(result).toEqual(mockQuote);
      expect(mockCacheService.get).toHaveBeenCalledWith('market:data:AAPL');
    });

    it('should return null for invalid symbol', async () => {
      mockCacheService.get.mockResolvedValue(null);
      
      const axios = require('axios');
      axios.get.mockResolvedValue({
        data: { c: null }
      });

      const result = await marketDataService.getQuote('INVALID');

      expect(result).toBeNull();
    });
  });

  describe('getMultipleQuotes', () => {
    it('should return quotes for multiple symbols', async () => {
      const mockQuotes = [
        {
          symbol: 'AAPL',
          price: 150.00,
          change: 2.50,
          changePercent: 1.69,
          volume: 1000000,
          timestamp: new Date()
        },
        {
          symbol: 'GOOGL',
          price: 2500.00,
          change: -10.00,
          changePercent: -0.40,
          volume: 500000,
          timestamp: new Date()
        }
      ];

      jest.spyOn(marketDataService, 'getQuote')
        .mockResolvedValueOnce(mockQuotes[0])
        .mockResolvedValueOnce(mockQuotes[1]);

      const result = await marketDataService.getMultipleQuotes(['AAPL', 'GOOGL']);

      expect(result.tickers).toHaveLength(2);
      expect(result.tickers).toEqual(mockQuotes);
    });
  });
});