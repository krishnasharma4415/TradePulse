import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../middleware/errorHandler';

export abstract class BaseController {
  protected handleSuccess(res: Response, data: any, message?: string) {
    res.json({
      success: true,
      data,
      message
    });
  }

  protected handleError(next: NextFunction, statusCode: number, message: string) {
    next(new ApiError(statusCode, message));
  }

  protected asyncHandler = (fn: Function) => {
    return (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  };
}