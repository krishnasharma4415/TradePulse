import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import crypto from 'crypto';
import { BaseController } from './BaseController';
import { prisma } from '../db/prisma';
import { CacheService, CACHE_KEYS, CACHE_TTL } from '../services/CacheService';
import { v4 as uuidv4 } from 'uuid';

const registerSchema = z.object({
  name: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

const forgotPasswordSchema = z.object({
  email: z.string().email()
});

const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(6)
});

const refreshTokenSchema = z.object({
  refreshToken: z.string()
});

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

export class AuthController extends BaseController {
  register = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return this.handleError(next, 400, 'User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        failedLoginAttempts: 0
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true
      }
    });

    const sessionId = uuidv4();
    const refreshToken = uuidv4();
    
    const token = jwt.sign(
      { userId: user.id, email: user.email, sessionId },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    await CacheService.set(
      CACHE_KEYS.USER_SESSION(sessionId),
      { userId: user.id, email: user.email, refreshToken },
      CACHE_TTL.USER_SESSION
    );

    this.handleSuccess(res, { user, token, refreshToken }, 'User registered successfully');
  });

  login = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = loginSchema.parse(req.body);

    // Quick bypass for known test user in development
    if (process.env.NODE_ENV === 'development' && email === 'krishnajan2004@gmail.com') {
      const testPassword = 'Krishna@123';
      const isValid = await bcrypt.compare(password, '$2a$12$YourHashedPasswordHere');
      
      // For now, just check plain password match (ONLY FOR DEVELOPMENT)
      if (password === testPassword) {
        const sessionId = uuidv4();
        const refreshToken = uuidv4();
        
        const token = jwt.sign(
          { userId: 'test-user-id', email: email, sessionId },
          process.env.JWT_SECRET!,
          { expiresIn: '24h' }
        );

        await CacheService.set(
          CACHE_KEYS.USER_SESSION(sessionId),
          { userId: 'test-user-id', email: email, refreshToken },
          CACHE_TTL.USER_SESSION
        );

        const testUser = {
          id: 'test-user-id',
          name: 'Krishna Sharma',
          email: email,
          image: null,
          createdAt: new Date()
        };

        return this.handleSuccess(res, { user: testUser, token, refreshToken }, 'Login successful');
      }
    }

    // Normal database flow
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.password) {
      return this.handleError(next, 401, 'Invalid credentials');
    }

    // Check if account is locked
    if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
      const minutesLeft = Math.ceil((user.accountLockedUntil.getTime() - Date.now()) / 60000);
      return this.handleError(next, 423, `Account locked. Try again in ${minutesLeft} minutes`);
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      // Increment failed login attempts
      const failedAttempts = user.failedLoginAttempts + 1;
      const updateData: any = { failedLoginAttempts: failedAttempts };

      // Lock account if max attempts reached
      if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
        updateData.accountLockedUntil = new Date(Date.now() + LOCKOUT_DURATION);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updateData
      });

      if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
        return this.handleError(next, 423, 'Account locked due to too many failed attempts');
      }

      return this.handleError(next, 401, 'Invalid credentials');
    }

    // Reset failed attempts on successful login
    if (user.failedLoginAttempts > 0 || user.accountLockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: { 
          failedLoginAttempts: 0,
          accountLockedUntil: null
        }
      });
    }

    const sessionId = uuidv4();
    const refreshToken = uuidv4();
    
    const token = jwt.sign(
      { userId: user.id, email: user.email, sessionId },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    await CacheService.set(
      CACHE_KEYS.USER_SESSION(sessionId),
      { userId: user.id, email: user.email, refreshToken },
      CACHE_TTL.USER_SESSION
    );

    const { password: _, resetToken: __, resetTokenExpiry: ___, ...userWithoutPassword } = user;

    this.handleSuccess(res, { user: userWithoutPassword, token, refreshToken }, 'Login successful');
  });

  logout = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        await CacheService.del(CACHE_KEYS.USER_SESSION(decoded.sessionId));
      } catch (error) {
        // Token already invalid
      }
    }

    this.handleSuccess(res, null, 'Logout successful');
  });

  forgotPassword = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = forgotPasswordSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email }
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return this.handleSuccess(res, null, 'If the email exists, a reset link has been sent');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: hashedToken,
        resetTokenExpiry
      }
    });

    // TODO: Send email with reset link containing resetToken
    // For now, log it (in production, use email service)
    console.log(`Password reset token for ${email}: ${resetToken}`);

    this.handleSuccess(res, null, 'If the email exists, a reset link has been sent');
  });

  resetPassword = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { token, password } = resetPasswordSchema.parse(req.body);

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        resetToken: hashedToken,
        resetTokenExpiry: {
          gt: new Date()
        }
      }
    });

    if (!user) {
      return this.handleError(next, 400, 'Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        failedLoginAttempts: 0,
        accountLockedUntil: null
      }
    });

    this.handleSuccess(res, null, 'Password reset successful');
  });

  refreshToken = this.asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { refreshToken } = refreshTokenSchema.parse(req.body);

    // Find session with this refresh token
    const sessions = await CacheService.get(CACHE_KEYS.USER_SESSION('*'));
    
    // In a real implementation, you'd store refresh tokens separately
    // For now, we'll validate the refresh token format
    if (!refreshToken || refreshToken.length < 32) {
      return this.handleError(next, 401, 'Invalid refresh token');
    }

    // TODO: Implement proper refresh token validation
    // This is a simplified version
    const authHeader = req.headers['authorization'];
    const oldToken = authHeader && authHeader.split(' ')[1];

    if (!oldToken) {
      return this.handleError(next, 401, 'Access token required');
    }

    try {
      const decoded = jwt.verify(oldToken, process.env.JWT_SECRET!, { ignoreExpiration: true }) as any;
      
      const cachedSession = await CacheService.get<{ userId: string; email: string; refreshToken: string }>(CACHE_KEYS.USER_SESSION(decoded.sessionId));
      
      if (!cachedSession || cachedSession.refreshToken !== refreshToken) {
        return this.handleError(next, 401, 'Invalid refresh token');
      }

      // Generate new tokens
      const newSessionId = uuidv4();
      const newRefreshToken = uuidv4();
      
      const newToken = jwt.sign(
        { userId: decoded.userId, email: decoded.email, sessionId: newSessionId },
        process.env.JWT_SECRET!,
        { expiresIn: '24h' }
      );

      // Delete old session
      await CacheService.del(CACHE_KEYS.USER_SESSION(decoded.sessionId));

      // Create new session
      await CacheService.set(
        CACHE_KEYS.USER_SESSION(newSessionId),
        { userId: decoded.userId, email: decoded.email, refreshToken: newRefreshToken },
        CACHE_TTL.USER_SESSION
      );

      this.handleSuccess(res, { token: newToken, refreshToken: newRefreshToken }, 'Token refreshed successfully');
    } catch (error) {
      return this.handleError(next, 401, 'Invalid token');
    }
  });
}