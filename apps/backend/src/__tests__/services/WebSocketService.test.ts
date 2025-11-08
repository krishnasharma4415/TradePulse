import { Server } from 'socket.io';
import { createServer } from 'http';
import { WebSocketService } from '../../services/WebSocketService';
import { MarketDataService } from '../../services/MarketDataService';

jest.mock('../../services/MarketDataService');

describe('WebSocketService', () => {
  let httpServer: any;
  let io: Server;
  let webSocketService: WebSocketService;

  beforeEach(() => {
    httpServer = createServer();
    io = new Server(httpServer);
    webSocketService = new WebSocketService(io);
  });

  afterEach(() => {
    webSocketService.cleanup();
    io.close();
    httpServer.close();
  });

  describe('broadcastPriceUpdate', () => {
    it('should broadcast price update to subscribed clients', () => {
      const mockTicker = {
        symbol: 'AAPL',
        price: 150.00,
        change: 2.50,
        changePercent: 1.69,
        volume: 1000000,
        timestamp: new Date()
      };

      const emitSpy = jest.spyOn(io, 'to').mockReturnValue({
        emit: jest.fn()
      } as any);

      webSocketService.broadcastPriceUpdate(mockTicker);

      expect(emitSpy).toHaveBeenCalledWith('symbol:AAPL');
    });
  });

  describe('getConnectedClientsCount', () => {
    it('should return 0 when no clients connected', () => {
      expect(webSocketService.getConnectedClientsCount()).toBe(0);
    });
  });

  describe('getSubscribedSymbols', () => {
    it('should return empty array when no symbols subscribed', () => {
      expect(webSocketService.getSubscribedSymbols()).toEqual([]);
    });
  });
});