/* eslint-disable max-lines-per-function */
import { compare } from 'bcrypt';
import { sign, verify } from 'jsonwebtoken';
import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { User } from '../../entities/user.entity';
import {
  InvalidCredentialsError,
  NotFoundError,
  TokenExpiredError,
  TokenInvalidError,
} from '../../utils/errors';
import { AuthService } from '../auth.service';

// Mock dependencies
jest.mock('../../config/database');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../utils/logger', () => ({
  getLogger: jest.fn(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  })),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<Repository<User>>;
  let mockFindOne: jest.Mock;

  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    password: 'hashedPassword123',
    fullName: 'Test User',
    dob: new Date('1990-01-15'),
    nationality: 'US',
    createdAt: new Date(),
    updatedAt: new Date(),
    setPassword: jest.fn(),
  } as User;

  beforeEach(() => {
    // Reset singleton instance
    (AuthService as any).instance = undefined;

    // Create mock repository
    mockFindOne = jest.fn();
    mockUserRepository = {
      findOne: mockFindOne,
    } as any;

    // Mock AppDataSource
    (AppDataSource.getRepository as jest.Mock) = jest.fn(() => mockUserRepository);

    // Get service instance
    authService = AuthService.getInstance();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signIn', () => {
    const email = 'test@example.com';
    const password = 'password123';

    it('should successfully sign in with valid credentials', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);
      (compare as jest.Mock).mockResolvedValue(true);
      (sign as jest.Mock).mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      // Act
      const result = await authService.signIn(email, password);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({ where: { email } });
      expect(compare).toHaveBeenCalledWith(password, mockUser.password);
      expect(result.user).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        fullName: mockUser.fullName,
      });
      expect(result.session).toHaveProperty('accessToken');
      expect(result.session).toHaveProperty('refreshToken');
      expect(result.session).toHaveProperty('expiresAt');
      expect(result.user).not.toHaveProperty('password');
    });

    it('should throw InvalidCredentialsError when user does not exist', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.signIn(email, password)).rejects.toThrow(InvalidCredentialsError);
      expect(mockFindOne).toHaveBeenCalledWith({ where: { email } });
      expect(compare).not.toHaveBeenCalled();
    });

    it('should throw InvalidCredentialsError when password is incorrect', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);
      (compare as jest.Mock).mockResolvedValue(false);

      // Act & Assert
      await expect(authService.signIn(email, password)).rejects.toThrow(InvalidCredentialsError);
      expect(mockFindOne).toHaveBeenCalledWith({ where: { email } });
      expect(compare).toHaveBeenCalledWith(password, mockUser.password);
    });

    it('should not return password in user object', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);
      (compare as jest.Mock).mockResolvedValue(true);
      (sign as jest.Mock).mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      // Act
      const result = await authService.signIn(email, password);

      // Assert
      expect(result.user).not.toHaveProperty('password');
      expect('password' in result.user).toBe(false);
    });
  });

  describe('refreshToken', () => {
    const validRefreshToken = 'valid-refresh-token';
    const decodedToken = {
      userId: mockUser.id,
      type: 'refresh',
      exp: Math.floor(Date.now() / 1000) + 3600,
    };

    it('should successfully refresh token with valid refresh token', async () => {
      // Arrange
      (verify as jest.Mock).mockReturnValue(decodedToken);
      mockFindOne.mockResolvedValue(mockUser);
      (sign as jest.Mock)
        .mockReturnValueOnce('new-access-token')
        .mockReturnValueOnce('new-refresh-token');

      // Act
      const result = await authService.refreshToken(validRefreshToken);

      // Assert
      expect(verify).toHaveBeenCalledWith(validRefreshToken, expect.any(String));
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: mockUser.id } });
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('expiresAt');
    });

    it('should throw TokenInvalidError when refresh token is missing userId', async () => {
      // Arrange
      (verify as jest.Mock).mockReturnValue({ exp: Date.now() });

      // Act & Assert
      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(TokenInvalidError);
      expect(mockFindOne).not.toHaveBeenCalled();
    });

    it('should throw TokenInvalidError when user not found', async () => {
      // Arrange
      (verify as jest.Mock).mockReturnValue(decodedToken);
      mockFindOne.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(TokenInvalidError);
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: mockUser.id } });
    });

    it('should throw TokenExpiredError when refresh token is expired', async () => {
      // Arrange
      const expiredError = new Error('Token expired');
      expiredError.name = 'TokenExpiredError';
      (verify as jest.Mock).mockImplementation(() => {
        throw expiredError;
      });

      // Act & Assert
      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(TokenExpiredError);
      expect(mockFindOne).not.toHaveBeenCalled();
    });

    it('should throw TokenInvalidError when refresh token is malformed', async () => {
      // Arrange
      const invalidError = new Error('Invalid token');
      invalidError.name = 'JsonWebTokenError';
      (verify as jest.Mock).mockImplementation(() => {
        throw invalidError;
      });

      // Act & Assert
      await expect(authService.refreshToken('invalid-token')).rejects.toThrow(TokenInvalidError);
      expect(mockFindOne).not.toHaveBeenCalled();
    });

    it('should throw TokenInvalidError for unexpected errors', async () => {
      // Arrange
      (verify as jest.Mock).mockImplementation(() => {
        throw new Error('Unexpected error');
      });

      // Act & Assert
      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(TokenInvalidError);
    });

    it('should throw TokenInvalidError when token type is not refresh', async () => {
      // Arrange
      const accessTokenDecoded = {
        userId: mockUser.id,
        type: 'access',
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
      (verify as jest.Mock).mockReturnValue(accessTokenDecoded);

      // Act & Assert
      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(TokenInvalidError);
      expect(mockFindOne).not.toHaveBeenCalled();
    });
  });

  describe('getUserById', () => {
    const userId = 'user-123';

    it('should successfully get user by ID without password', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);

      // Act
      const result = await authService.getUserById(userId);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: userId } });
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        fullName: mockUser.fullName,
        dob: mockUser.dob,
        nationality: mockUser.nationality,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
      expect(result).not.toHaveProperty('password');
    });

    it('should throw NotFoundError when user does not exist', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.getUserById(userId)).rejects.toThrow(NotFoundError);
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: userId } });
    });

    it('should not include password in returned user object', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);

      // Act
      const result = await authService.getUserById(userId);

      // Assert
      expect('password' in result).toBe(false);
      expect(result).not.toHaveProperty('password');
    });
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance on multiple calls', () => {
      // Act
      const instance1 = AuthService.getInstance();
      const instance2 = AuthService.getInstance();

      // Assert
      expect(instance1).toBe(instance2);
    });
  });
});
