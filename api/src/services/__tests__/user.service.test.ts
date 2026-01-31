/* eslint-disable max-lines-per-function */
import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { User } from '../../entities/user.entity';
import { NotFoundError } from '../../utils/errors';
import { UserService } from '../user.service';

// Mock dependencies
jest.mock('../../config/database');
jest.mock('../../utils/logger', () => ({
  getLogger: jest.fn(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  })),
}));

describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<Repository<User>>;
  let mockFindOne: jest.Mock;
  let mockSave: jest.Mock;

  const userId = 'user-123';
  const mockUser: User = {
    id: userId,
    email: 'test@example.com',
    password: 'hashedPassword',
    fullName: 'Old Name',
    dob: new Date('1980-01-01'),
    nationality: 'UK',
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-01-01'),
    setPassword: jest.fn(),
  } as User;

  beforeEach(() => {
    // Reset singleton instance
    (UserService as any).instance = undefined;

    // Create mock repository methods
    mockFindOne = jest.fn();
    mockSave = jest.fn();

    mockUserRepository = {
      findOne: mockFindOne,
      save: mockSave,
    } as any;

    // Mock AppDataSource
    (AppDataSource.getRepository as jest.Mock) = jest.fn(() => mockUserRepository);

    // Get service instance
    userService = UserService.getInstance();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserById', () => {
    it('should successfully get user by ID without password', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);

      // Act
      const result = await userService.getUserById(userId);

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
      expect('password' in result).toBe(false);
    });

    it('should throw NotFoundError when user does not exist', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);

      // Act & Assert
      await expect(userService.getUserById(userId)).rejects.toThrow(NotFoundError);
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: userId } });
    });

    it('should not include password in returned user object', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockUser);

      // Act
      const result = await userService.getUserById(userId);

      // Assert
      expect('password' in result).toBe(false);
      expect(result).not.toHaveProperty('password');
    });
  });

  describe('updateUserProfile', () => {
    const updateData = {
      fullName: 'New Name',
      dob: '1990-01-15',
      nationality: 'US',
    };

    it('should successfully update user profile', async () => {
      // Arrange
      const updatedUser = {
        ...mockUser,
        fullName: updateData.fullName,
        dob: new Date(updateData.dob),
        nationality: updateData.nationality,
        updatedAt: new Date(),
      };
      mockFindOne.mockResolvedValue(mockUser);
      mockSave.mockResolvedValue(updatedUser);

      // Act
      const result = await userService.updateUserProfile(userId, updateData);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: userId } });
      expect(mockUser.fullName).toBe(updateData.fullName);
      expect(mockUser.dob).toEqual(new Date(updateData.dob));
      expect(mockUser.nationality).toBe(updateData.nationality);
      expect(mockSave).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundError when user does not exist', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);

      // Act & Assert
      await expect(userService.updateUserProfile(userId, updateData)).rejects.toThrow(
        NotFoundError,
      );
      expect(mockFindOne).toHaveBeenCalledWith({ where: { id: userId } });
      expect(mockSave).not.toHaveBeenCalled();
    });

    it('should convert dob string to Date object', async () => {
      // Arrange
      const dobString = '1990-01-15';
      const updateDataWithDob = {
        ...updateData,
        dob: dobString,
      };
      mockFindOne.mockResolvedValue(mockUser);
      mockSave.mockResolvedValue(mockUser);

      // Act
      await userService.updateUserProfile(userId, updateDataWithDob);

      // Assert
      expect(mockUser.dob).toEqual(new Date(dobString));
    });

    it('should update all profile fields correctly', async () => {
      // Arrange
      const updateDataAll = {
        fullName: 'John Doe',
        dob: '1995-05-20',
        nationality: 'CA',
      };
      mockFindOne.mockResolvedValue(mockUser);
      mockSave.mockResolvedValue(mockUser);

      // Act
      await userService.updateUserProfile(userId, updateDataAll);

      // Assert
      expect(mockUser.fullName).toBe(updateDataAll.fullName);
      expect(mockUser.dob).toEqual(new Date(updateDataAll.dob));
      expect(mockUser.nationality).toBe(updateDataAll.nationality);
    });
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance on multiple calls', () => {
      // Act
      const instance1 = UserService.getInstance();
      const instance2 = UserService.getInstance();

      // Assert
      expect(instance1).toBe(instance2);
    });
  });
});
