/* eslint-disable max-lines-per-function */
import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Onboarding, OnboardingStatus } from '../../entities/onboarding.entity';
import { User } from '../../entities/user.entity';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { OnboardingService } from '../onboarding.service';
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
jest.mock('../user.service');

describe('OnboardingService', () => {
  let onboardingService: OnboardingService;
  let mockOnboardingRepository: jest.Mocked<Repository<Onboarding>>;
  let mockUserService: jest.Mocked<UserService>;
  let mockFindOne: jest.Mock;
  let mockCreate: jest.Mock;
  let mockSave: jest.Mock;
  let mockUpdateUserProfile: jest.Mock;

  const userId = 'user-123';
  const mockUser: User = {
    id: userId,
    email: 'test@example.com',
    password: 'hashedPassword',
    fullName: 'Old Name',
    dob: new Date('1980-01-01'),
    nationality: 'UK',
    createdAt: new Date(),
    updatedAt: new Date(),
    setPassword: jest.fn(),
  } as User;

  const onboardingData = {
    userId,
    profile: {
      fullName: 'John Doe',
      dob: '1990-01-15',
      nationality: 'US',
    },
    document: {
      documentType: 'passport',
      documentNumber: 'AB123456',
    },
    address: {
      addressLine: '123 Main Street',
      city: 'New York',
      country: 'USA',
    },
    consents: {
      termsAccepted: true,
      details: { consentVersion: '1.0' },
    },
  };

  const mockOnboarding: Onboarding = {
    id: 'onboarding-123',
    userId,
    documentType: 'passport',
    documentNumber: 'AB123456',
    addressLine: '123 Main Street',
    city: 'New York',
    country: 'USA',
    refNumber: 'REF-abc12345-1234567890-abcdef',
    status: OnboardingStatus.IN_PROGRESS,
    termsAccepted: true,
    details: { consentVersion: '1.0' },
    createdAt: new Date(),
    updatedAt: new Date(),
    user: mockUser,
  };

  beforeEach(() => {
    // Reset singleton instance
    (OnboardingService as any).instance = undefined;

    // Create mock repository methods
    mockFindOne = jest.fn();
    mockCreate = jest.fn();
    mockSave = jest.fn();

    mockOnboardingRepository = {
      findOne: mockFindOne,
      create: mockCreate,
      save: mockSave,
    } as any;

    // Mock AppDataSource
    (AppDataSource.getRepository as jest.Mock) = jest.fn((entity) => {
      if (entity === Onboarding) {
        return mockOnboardingRepository;
      }
      return {};
    });

    // Mock UserService
    mockUpdateUserProfile = jest.fn().mockResolvedValue({
      ...mockUser,
      fullName: onboardingData.profile.fullName,
      dob: new Date(onboardingData.profile.dob),
      nationality: onboardingData.profile.nationality,
    });
    mockUserService = {
      updateUserProfile: mockUpdateUserProfile,
    } as any;

    (UserService.getInstance as jest.Mock) = jest.fn(() => mockUserService);

    // Get service instance
    onboardingService = OnboardingService.getInstance();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('submitOnboarding', () => {
    it('should successfully submit onboarding and update user profile', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null); // No existing onboarding
      mockCreate.mockReturnValue(mockOnboarding);
      mockSave.mockResolvedValue(mockOnboarding);

      // Act
      const result = await onboardingService.submitOnboarding(onboardingData);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({ where: { userId } });
      expect(mockUpdateUserProfile).toHaveBeenCalledWith(userId, {
        fullName: onboardingData.profile.fullName,
        dob: onboardingData.profile.dob,
        nationality: onboardingData.profile.nationality,
      });
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          userId,
          documentType: onboardingData.document.documentType,
          documentNumber: onboardingData.document.documentNumber,
          addressLine: onboardingData.address.addressLine,
          city: onboardingData.address.city,
          country: onboardingData.address.country,
          refNumber: expect.any(String),
          status: OnboardingStatus.IN_PROGRESS,
          termsAccepted: onboardingData.consents.termsAccepted,
          details: onboardingData.consents.details,
        }),
      );
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(mockOnboarding);
      expect(result.status).toBe(OnboardingStatus.IN_PROGRESS);
    });

    it('should throw ValidationError when user has already submitted onboarding', async () => {
      // Arrange
      const existingOnboarding = { ...mockOnboarding };
      mockFindOne.mockResolvedValue(existingOnboarding);

      // Act & Assert
      await expect(onboardingService.submitOnboarding(onboardingData)).rejects.toThrow(
        ValidationError,
      );
      expect(mockFindOne).toHaveBeenCalledWith({ where: { userId } });
      expect(mockUpdateUserProfile).not.toHaveBeenCalled();
      expect(mockCreate).not.toHaveBeenCalled();
      expect(mockSave).not.toHaveBeenCalled();
    });

    it('should generate unique refNumber with userId prefix', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);
      mockCreate.mockReturnValue(mockOnboarding);
      mockSave.mockResolvedValue(mockOnboarding);

      // Act
      await onboardingService.submitOnboarding(onboardingData);

      // Assert
      const createCall = mockCreate.mock.calls[0][0];
      expect(createCall.refNumber).toMatch(/^REF-.+-\d+-[a-f0-9]+$/);
      expect(createCall.refNumber).toContain(userId.substring(0, 8));
      expect(createCall.refNumber.startsWith('REF-')).toBe(true);
    });

    it('should update user profile with correct data', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);
      mockCreate.mockReturnValue(mockOnboarding);
      mockSave.mockResolvedValue(mockOnboarding);

      // Act
      await onboardingService.submitOnboarding(onboardingData);

      // Assert
      expect(mockUpdateUserProfile).toHaveBeenCalledWith(userId, {
        fullName: 'John Doe',
        dob: '1990-01-15',
        nationality: 'US',
      });
    });

    it('should create onboarding with all required fields', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);
      mockCreate.mockReturnValue(mockOnboarding);
      mockSave.mockResolvedValue(mockOnboarding);

      // Act
      await onboardingService.submitOnboarding(onboardingData);

      // Assert
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          userId,
          documentType: 'passport',
          documentNumber: 'AB123456',
          addressLine: '123 Main Street',
          city: 'New York',
          country: 'USA',
          status: OnboardingStatus.IN_PROGRESS,
          termsAccepted: true,
          details: { consentVersion: '1.0' },
        }),
      );
    });

    it('should handle onboarding without optional details field', async () => {
      // Arrange
      const dataWithoutDetails = {
        ...onboardingData,
        consents: {
          termsAccepted: true,
        },
      };
      mockFindOne.mockResolvedValue(null);
      mockCreate.mockReturnValue({ ...mockOnboarding, details: undefined });
      mockSave.mockResolvedValue({ ...mockOnboarding, details: undefined });

      // Act
      const result = await onboardingService.submitOnboarding(dataWithoutDetails);

      // Assert
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          details: undefined,
        }),
      );
      expect(result).toBeDefined();
    });

    it('should propagate NotFoundError from UserService when user does not exist', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);
      mockUpdateUserProfile.mockRejectedValue(new NotFoundError('User not found'));

      // Act & Assert
      await expect(onboardingService.submitOnboarding(onboardingData)).rejects.toThrow(
        NotFoundError,
      );
      expect(mockUpdateUserProfile).toHaveBeenCalled();
      expect(mockCreate).not.toHaveBeenCalled();
      expect(mockSave).not.toHaveBeenCalled();
    });

    it('should set status to IN_PROGRESS by default', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);
      mockCreate.mockReturnValue(mockOnboarding);
      mockSave.mockResolvedValue(mockOnboarding);

      // Act
      const result = await onboardingService.submitOnboarding(onboardingData);

      // Assert
      expect(result.status).toBe(OnboardingStatus.IN_PROGRESS);
      const createCall = mockCreate.mock.calls[0][0];
      expect(createCall.status).toBe(OnboardingStatus.IN_PROGRESS);
    });
  });

  describe('getOnboardingStatus', () => {
    it('should return onboarding status when it exists', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockOnboarding);

      // Act
      const result = await onboardingService.getOnboardingStatus(userId);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(mockOnboarding);
    });

    it('should return null when onboarding does not exist', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(null);

      // Act
      const result = await onboardingService.getOnboardingStatus(userId);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
      expect(result).toBeNull();
    });

    it('should order by createdAt DESC to get most recent', async () => {
      // Arrange
      mockFindOne.mockResolvedValue(mockOnboarding);

      // Act
      await onboardingService.getOnboardingStatus(userId);

      // Assert
      expect(mockFindOne).toHaveBeenCalledWith({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance on multiple calls', () => {
      // Act
      const instance1 = OnboardingService.getInstance();
      const instance2 = OnboardingService.getInstance();

      // Assert
      expect(instance1).toBe(instance2);
    });
  });
});
