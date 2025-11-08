import { Server, Socket } from 'socket.io';
import { BaseService } from './BaseService';
import { MarketDataService } from './MarketDataService';
// Types defined locally to avoid import issues
interface MarketTicker {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
}

interface WebSocketMessage {
  type: 'PRICE_UPDATE' | 'PORTFOLIO_UPDATE' | 'NEWS_UPDATE';
  data: MarketTicker | any;
  timestamp: Date;
}

export class WebSocketService extends BaseService {
  private io: Server;
  private marketDataService = new MarketDataService();
  private connectedClients = new Map<string, Socket>();
  private subscribedSymbols = new Set<string>();
  private priceUpdateInterval: NodeJS.Timeout | null = null;

  constructor(io: Server) {
    super();
    this.io = io;
    this.setupEventHandlers();
    this.startPriceUpdates();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      this.logger.info(`Client connected: ${socket.id}`);
      this.connectedClients.set(socket.id, socket);

      socket.on('subscribe', (symbols: string[]) => {
        this.handleSubscription(socket, symbols);
      });

      socket.on('unsubscribe', (symbols: string[]) => {
        this.handleUnsubscription(socket, symbols);
      });

      socket.on('disconnect', () => {
        this.logger.info(`Client disconnected: ${socket.id}`);
        this.connectedClients.delete(socket.id);
      });
    });
  }

  private handleSubscription(socket: Socket, symbols: string[]) {
    symbols.forEach(symbol => {
      const normalizedSymbol = symbol.toUpperCase();
      socket.join(`symbol:${normalizedSymbol}`);
      this.subscribedSymbols.add(normalizedSymbol);
      this.logger.info(`Client ${socket.id} subscribed to ${normalizedSymbol}`);
    });
  }

  private handleUnsubscription(socket: Socket, symbols: string[]) {
    symbols.forEach(symbol => {
      const normalizedSymbol = symbol.toUpperCase();
      socket.leave(`symbol:${normalizedSymbol}`);
      this.logger.info(`Client ${socket.id} unsubscribed from ${normalizedSymbol}`);
    });
  }

  private startPriceUpdates() {
    this.priceUpdateInterval = setInterval(async () => {
      if (this.subscribedSymbols.size === 0) return;

      try {
        const symbols = Array.from(this.subscribedSymbols);
        const marketData = await this.marketDataService.getMultipleQuotes(symbols);
        
        marketData.tickers.forEach((ticker: MarketTicker) => {
          this.broadcastPriceUpdate(ticker);
        });
      } catch (error) {
        this.logger.error('Error updating prices:', error);
      }
    }, 10000);
  }

  public broadcastPriceUpdate(ticker: MarketTicker) {
    const message: WebSocketMessage = {
      type: 'PRICE_UPDATE',
      data: ticker,
      timestamp: new Date()
    };

    this.io.to(`symbol:${ticker.symbol}`).emit('priceUpdate', message);
    
    this.cache.publish('price_updates', message);
  }

  public broadcastToAll(event: string, data: any) {
    this.io.emit(event, data);
  }

  public broadcastToRoom(room: string, event: string, data: any) {
    this.io.to(room).emit(event, data);
  }

  public getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  public getSubscribedSymbols(): string[] {
    return Array.from(this.subscribedSymbols);
  }

  public cleanup() {
    if (this.priceUpdateInterval) {
      clearInterval(this.priceUpdateInterval);
    }
  }
}