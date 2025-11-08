import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { BaseController } from './BaseController';
import { PortfolioService } from '../services/PortfolioService';

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

const addHoldingSchema = z.object({
  symbol: z.string().min(1),
  quantity: z.number().positive(),
  buyPrice: z.number().positive()
});

const updateHoldingSchema = z.object({
  quantity: z.number().positive(),
  buyPrice: z.number().positive()
});

export class PortfolioController extends BaseController {
  private portfolioService = new PortfolioService();

  getPortfolio = this.asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return this.handleError(next, 401, 'User not authenticated');
    }

    const portfolio = await this.portfolioService.getUserPortfolio(req.user.id);
    this.handleSuccess(res, portfolio);
  });

  addHolding = this.asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return this.handleError(next, 401, 'User not authenticated');
    }

    const { symbol, quantity, buyPrice } = addHoldingSchema.parse(req.body);
    
    const holding = await this.portfolioService.addHolding(
      req.user.id,
      symbol,
      quantity,
      buyPrice
    );

    this.handleSuccess(res, holding, 'Holding added successfully');
  });

  updateHolding = this.asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return this.handleError(next, 401, 'User not authenticated');
    }

    const { id } = req.params;
    const { quantity, buyPrice } = updateHoldingSchema.parse(req.body);
    
    const holding = await this.portfolioService.updateHolding(
      req.user.id,
      id,
      quantity,
      buyPrice
    );

    this.handleSuccess(res, holding, 'Holding updated successfully');
  });

  removeHolding = this.asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return this.handleError(next, 401, 'User not authenticated');
    }

    const { id } = req.params;
    
    await this.portfolioService.removeHolding(req.user.id, id);
    this.handleSuccess(res, null, 'Holding removed successfully');
  });
}