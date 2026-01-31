import { NextFunction, Request, Response } from 'express';
import { JwtPayload, verify } from 'jsonwebtoken';
import config from '../config';
import { TokenExpiredError, TokenInvalidError, UnauthorizedError } from '../utils/errors';
import { getLogger, setUserId } from '../utils/logger';

interface JwtPayloadWithUserId extends JwtPayload {
  userId: string;
  type?: string;
}

/**
 * Authentication middleware
 * - Extracts JWT token from Authorization header
 * - Validates and verifies the token
 * - Attaches userId to request object
 * - Updates logger context with userId
 *
 * @example
 * router.get('/protected', authMiddleware, protectedRoute);
 */
export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Get logger from request or use getLogger utility
    const log = req.log || getLogger();

    // Extract Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      log.warn('Missing Authorization header');
      throw new UnauthorizedError('Authorization header is required');
    }

    // Check if header starts with "Bearer "
    if (!authHeader.startsWith('Bearer ')) {
      log.warn('Invalid Authorization header format');
      throw new UnauthorizedError('Authorization header must start with "Bearer "');
    }

    // Extract token (remove "Bearer " prefix)
    const token = authHeader.substring(7);

    if (!token) {
      log.warn('Empty token in Authorization header');
      throw new UnauthorizedError('Token is required');
    }

    // Verify and decode the token
    let decoded: JwtPayloadWithUserId;

    try {
      decoded = verify(token, config.jwt.secret) as JwtPayloadWithUserId;
    } catch (error) {
      // Handle specific JWT errors
      if (error instanceof Error && error.name === 'TokenExpiredError') {
        log.warn({ token }, 'Token expired');
        throw new TokenExpiredError();
      }

      if (error instanceof Error && error.name === 'JsonWebTokenError') {
        log.warn({ token, error: error.message }, 'Invalid token');
        throw new TokenInvalidError();
      }

      log.error({ error }, 'Unexpected error during token verification');
      throw new TokenInvalidError('Failed to verify token');
    }

    // Extract userId from token payload
    if (!decoded.userId) {
      log.warn({ decoded }, 'Token missing userId');
      throw new TokenInvalidError('Token does not contain user information');
    }

    // Validate that this is an access token, not a refresh token
    if (decoded.type !== 'access') {
      log.warn({ type: decoded.type }, 'Invalid token type for authentication');
      throw new TokenInvalidError('Invalid token type');
    }

    // Attach userId to request
    req.userId = decoded.userId;

    // Update logger context with userId
    setUserId(decoded.userId);

    // Update request logger with userId
    if (req.log) {
      req.log = req.log.child({ userId: decoded.userId });
    }

    log.debug({ userId: decoded.userId }, 'User authenticated');

    next();
  } catch (error) {
    next(error);
  }
};
