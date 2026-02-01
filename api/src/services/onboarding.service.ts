import { randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { isValidStatusTransition, STATUS_TRANSITIONS } from '../constants/statusTransitions';
import { Onboarding, OnboardingStatus } from '../entities/onboarding.entity';
import { ValidationError } from '../utils/errors';
import { getLogger } from '../utils/logger';
import { UserService } from './user.service';

interface OnboardingCreateData {
  userId: string;
  profile: {
    fullName: string;
    dob: string;
    nationality: string;
  };
  document: {
    documentType: string;
    documentNumber: string;
  };
  address: {
    addressLine: string;
    city: string;
    country: string;
  };
  consents: {
    termsAccepted: boolean;
    details?: Record<string, unknown>;
  };
}

export class OnboardingService {
  private static instance: OnboardingService;
  private onboardingRepository: Repository<Onboarding>;
  private userService: UserService;
  private log = getLogger();

  private constructor() {
    this.onboardingRepository = AppDataSource.getRepository(Onboarding);
    this.userService = UserService.getInstance();
  }

  /**
   * Get singleton instance of OnboardingService
   */
  static getInstance(): OnboardingService {
    if (!OnboardingService.instance) {
      OnboardingService.instance = new OnboardingService();
    }
    return OnboardingService.instance;
  }

  /**
   * Generate a unique reference number with userId
   */
  private generateRefNumber(userId: string): string {
    const timestamp = Date.now();
    const random = randomBytes(6).toString('hex');
    // Use first 8 characters of userId for uniqueness
    const userIdPrefix = userId.substring(0, 8);
    return `REF-${userIdPrefix}-${timestamp}-${random}`;
  }

  /**
   * Submit onboarding application
   */
  async submitOnboarding(data: OnboardingCreateData): Promise<Onboarding> {
    // Check if user has already submitted onboarding
    const existingOnboarding = await this.onboardingRepository.findOne({
      where: { userId: data.userId },
    });

    if (existingOnboarding) {
      this.log.warn({ userId: data.userId }, 'User has already submitted onboarding');
      throw new ValidationError('Onboarding application already exists for this user', {
        userId: 'User has already submitted an onboarding application',
      });
    }

    // Generate unique reference number with userId
    const refNumber = this.generateRefNumber(data.userId);

    // Update user profile information
    await this.userService.updateUserProfile(data.userId, {
      fullName: data.profile.fullName,
      dob: data.profile.dob,
      nationality: data.profile.nationality,
    });

    // Create onboarding entity
    const onboarding = this.onboardingRepository.create({
      userId: data.userId,
      documentType: data.document.documentType,
      documentNumber: data.document.documentNumber,
      addressLine: data.address.addressLine,
      city: data.address.city,
      country: data.address.country,
      refNumber,
      status: OnboardingStatus.IN_PROGRESS,
      termsAccepted: data.consents.termsAccepted,
      details: data.consents.details,
    });

    // Save to database
    const savedOnboarding = await this.onboardingRepository.save(onboarding);

    this.log.info(
      { userId: data.userId, onboardingId: savedOnboarding.id, refNumber },
      'Onboarding submitted successfully',
    );

    return savedOnboarding;
  }

  /**
   * Get user's onboarding status
   */
  async getOnboardingStatus(userId: string): Promise<Onboarding | null> {
    const onboarding = await this.onboardingRepository.findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    return onboarding;
  }

  /**
   * Process verification status change
   * @param refNumber - Reference number of the onboarding application
   * @param newStatus - New status to transition to
   * @returns Updated onboarding entity
   */
  async processVerification(refNumber: string, newStatus: OnboardingStatus): Promise<Onboarding> {
    // Find onboarding by reference number
    const onboarding = await this.onboardingRepository.findOne({
      where: { refNumber },
    });

    if (!onboarding) {
      this.log.warn({ refNumber }, 'Onboarding not found for reference number');
      throw new ValidationError('Onboarding application not found', {
        refNumber: 'No onboarding application found with this reference number',
      });
    }

    // Store current status for logging
    const currentStatus = onboarding.status;

    // Check if status transition is valid
    if (!isValidStatusTransition(currentStatus, newStatus)) {
      const allowedTransitions = STATUS_TRANSITIONS[currentStatus] || [];
      this.log.warn(
        { refNumber, currentStatus, newStatus, allowedTransitions },
        'Invalid status transition attempted',
      );
      throw new ValidationError(
        `Cannot transition from ${currentStatus} to ${newStatus}. Allowed transitions: ${allowedTransitions.join(', ') || 'none'}`,
        {
          status: `Invalid status transition. Current status: ${currentStatus}. Allowed: ${allowedTransitions.join(', ') || 'none'}`,
        },
      );
    }

    // Update status
    onboarding.status = newStatus;
    onboarding.updatedAt = new Date();

    // Save to database
    const updatedOnboarding = await this.onboardingRepository.save(onboarding);

    this.log.info(
      { refNumber, oldStatus: currentStatus, newStatus, onboardingId: updatedOnboarding.id },
      'Verification status updated successfully',
    );

    return updatedOnboarding;
  }
}
