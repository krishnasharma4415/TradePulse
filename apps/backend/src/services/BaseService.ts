import { prisma } from '../db/prisma';
import { CacheService } from './CacheService';
import { logger } from '../utils/logger';

export abstract class BaseService {
  protected db = prisma;
  protected cache = CacheService;
  protected logger = logger;

  protected async handleServiceError(error: any, operation: string) {
    this.logger.error(`${operation} failed:`, error);
    throw new Error(`${operation} failed: ${error.message}`);
  }
}