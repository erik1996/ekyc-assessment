/**
 * Verification Process DTO
 */

import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { OnboardingStatus } from '../entities/onboarding.entity';

export class VerificationProcessDto {
  @IsNotEmpty({ message: 'Reference number is required' })
  @IsString({ message: 'Reference number must be a string' })
  refNumber!: string;

  @IsNotEmpty({ message: 'Status is required' })
  @IsEnum(OnboardingStatus, {
    message: `Status must be one of: ${Object.values(OnboardingStatus).join(', ')}`,
  })
  status!: OnboardingStatus;
}
