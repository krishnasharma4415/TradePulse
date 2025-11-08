import { createClient } from 'redis';

const client = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    tls: process.env.REDIS_URL?.includes('upstash.io') ? true : undefined,
    rejectUnauthorized: false
  }
});

client.on('error', (err) => {
  // Silently log Redis errors in development
  if (process.env.NODE_ENV !== 'production') {
    // Don't spam console with connection errors
  } else {
    console.error('Redis Client Error', err);
  }
});

export const connectRedis = async () => {
  if (!client.isOpen) {
    try {
      // Add timeout for Redis connection
      const connectPromise = client.connect();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Redis connection timeout')), 3000)
      );
      
      await Promise.race([connectPromise, timeoutPromise]);
    } catch (error) {
      // Allow server to start without Redis in development
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
      console.log('Redis connection failed, continuing without cache');
    }
  }
  return client;
};

export { client as redisClient };