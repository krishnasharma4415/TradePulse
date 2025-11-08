import { redisClient } from '../redis/client';

export const CACHE_KEYS = {
  MARKET_DATA: (symbol: string) => `market:data:${symbol}`,
  MARKET_LIST: 'market:list:all',
  NEWS_FEED: (page: number) => `news:feed:${page}`,
  PORTFOLIO: (userId: string) => `portfolio:${userId}`,
  USER_SESSION: (sessionId: string) => `session:${sessionId}`,
  REFRESH_TOKEN: (token: string) => `refresh:${token}`
};

export const CACHE_TTL = {
  MARKET_DATA: 10,
  NEWS_FEED: 300,
  PORTFOLIO: 60,
  USER_SESSION: 86400 // 24 hours to match JWT expiry
};

export class CacheService {
  static async get<T>(key: string): Promise<T | null> {
    try {
      if (!redisClient.isOpen) return null;
      
      // Add timeout to prevent hanging
      const getPromise = redisClient.get(key);
      const timeoutPromise = new Promise<null>((resolve) => 
        setTimeout(() => resolve(null), 1000)
      );
      
      const data = await Promise.race([getPromise, timeoutPromise]);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      // Silently fail in development
      return null;
    }
  }

  static async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      if (!redisClient.isOpen) return;
      const serialized = JSON.stringify(value);
      
      // Add timeout to prevent hanging
      const setPromise = ttl 
        ? redisClient.setEx(key, ttl, serialized)
        : redisClient.set(key, serialized);
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Redis set timeout')), 1000)
      );
      
      await Promise.race([setPromise, timeoutPromise]);
    } catch (error) {
      // Silently fail in development
    }
  }

  static async del(key: string): Promise<void> {
    try {
      if (!redisClient.isOpen) return;
      
      // Add timeout to prevent hanging
      const delPromise = redisClient.del(key);
      const timeoutPromise = new Promise<void>((resolve) => 
        setTimeout(() => resolve(), 1000)
      );
      
      await Promise.race([delPromise, timeoutPromise]);
    } catch (error) {
      // Silently fail in development
    }
  }

  static async publish(channel: string, message: any): Promise<void> {
    try {
      if (!redisClient.isOpen) return;
      await redisClient.publish(channel, JSON.stringify(message));
    } catch (error) {
      // Silently fail in development
    }
  }

  static async subscribe(channel: string, callback: (message: any) => void): Promise<void> {
    try {
      if (!redisClient.isOpen) return;
      const subscriber = redisClient.duplicate();
      await subscriber.connect();
      await subscriber.subscribe(channel, (message) => {
        try {
          const parsed = JSON.parse(message);
          callback(parsed);
        } catch (error) {
          // Silently fail
        }
      });
    } catch (error) {
      // Silently fail in development
    }
  }
}