import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Simple in-memory cache for development to speed up auth
const userCache = new Map<string, any>();

export const cacheUser = (email: string, user: any) => {
  userCache.set(email, { ...user, cachedAt: Date.now() });
};

export const getCachedUser = (email: string) => {
  const cached = userCache.get(email);
  if (!cached) return null;
  
  // Cache for 5 minutes
  if (Date.now() - cached.cachedAt > 5 * 60 * 1000) {
    userCache.delete(email);
    return null;
  }
  
  return cached;
};

export const clearUserCache = (email: string) => {
  userCache.delete(email);
};
