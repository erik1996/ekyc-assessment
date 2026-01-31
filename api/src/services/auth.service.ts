import { compare } from 'bcrypt';
import { sign, verify } from 'jsonwebtoken';
import { Repository } from 'typeorm';
import config from '../config';
import { AppDataSource } from '../config/database';
import { User } from '../entities/user.entity';
import type { SessionResponse, TokenPayload } from '../types';
import {
  InvalidCredentialsError,
  NotFoundError,
  TokenExpiredError,
  TokenInvalidError,
} from '../utils/errors';
import { getLogger } from '../utils/logger';

export class AuthService {
  private static instance: AuthService;
  private userRepository: Repository<User>;
  private log = getLogger();

  private constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  /**
   * Get singleton instance of AuthService
   */
  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Sign in user with email and password
   */
  async signIn(email: string, password: string): Promise<{ user: User; session: SessionResponse }> {
    // Find user by email
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      this.log.warn({ email }, 'Login attempt with non-existent email');
      throw new InvalidCredentialsError();
    }

    // Verify password
    const isPasswordValid = await compare(password, user.password);

    if (!isPasswordValid) {
      this.log.warn({ email, userId: user.id }, 'Login attempt with invalid password');
      throw new InvalidCredentialsError();
    }

    // Generate tokens
    const session = this.generateTokens(user);

    this.log.info({ userId: user.id, email }, 'User signed in successfully');

    // Return user without password
    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
    };

    return {
      user: userWithoutPassword as User,
      session,
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<SessionResponse> {
    try {
      // Verify refresh token
      const decoded = verify(refreshToken, config.jwt.secret) as unknown as {
        userId: string;
        type: string;
        exp: number;
      };

      if (!decoded.userId) {
        this.log.warn('Refresh token missing user information');
        throw new TokenInvalidError('Invalid refresh token');
      }

      // Validate that this is actually a refresh token
      if (decoded.type !== 'refresh') {
        this.log.warn('Token used for refresh is not a refresh token');
        throw new TokenInvalidError('Invalid token type for refresh');
      }

      // Find user
      const user = await this.userRepository.findOne({
        where: { id: decoded.userId },
      });

      if (!user) {
        this.log.warn({ userId: decoded.userId }, 'User not found for refresh token');
        throw new TokenInvalidError('User not found');
      }

      // Generate new tokens
      const session = this.generateTokens(user);

      this.log.info({ userId: user.id }, 'Token refreshed successfully');

      return session;
    } catch (error) {
      if (error instanceof TokenExpiredError || error instanceof TokenInvalidError) {
        throw error;
      }

      if (error instanceof Error && error.name === 'TokenExpiredError') {
        this.log.warn('Refresh token expired');
        throw new TokenExpiredError('Refresh token has expired');
      }

      if (error instanceof Error && error.name === 'JsonWebTokenError') {
        this.log.warn('Invalid refresh token format');
        throw new TokenInvalidError('Invalid refresh token');
      }

      this.log.error({ error }, 'Unexpected error during token refresh');
      throw new TokenInvalidError('Failed to refresh token');
    }
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(user: User): SessionResponse {
    // Generate access token
    const accessPayload: TokenPayload = {
      userId: user.id,
      type: 'access',
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const accessToken = sign(accessPayload as object, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    } as any);

    // Generate refresh token
    const refreshPayload: TokenPayload = {
      userId: user.id,
      type: 'refresh',
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const refreshToken = sign(refreshPayload as object, config.jwt.secret, {
      expiresIn: config.jwt.refreshExpiresIn,
    } as any);

    // Calculate expiration date for access token
    // Parse the minutes from the formatted string (e.g., "15m" -> 15)
    // Extract numeric value by removing any non-digit characters except the number
    const minutesMatch = config.jwt.expiresIn.match(/^(\d+)/);
    const minutes = minutesMatch ? parseInt(minutesMatch[1], 10) : 15; // Default to 15 if parsing fails
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + minutes);

    return {
      accessToken,
      refreshToken,
      expiresAt,
    };
  }

  /**
   * Get user by ID (without password)
   */
  async getUserById(userId: string): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      this.log.warn({ userId }, 'User not found');
      throw new NotFoundError('User not found');
    }

    // Return user without password
    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      dob: user.dob,
      nationality: user.nationality,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return userWithoutPassword as Omit<User, 'password'>;
  }
}
