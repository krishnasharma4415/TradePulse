export const redisConfig = {
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  tls: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : undefined,
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000)
    return delay
  },
  maxRetriesPerRequest: 3
}