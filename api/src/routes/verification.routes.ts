import { Router } from 'express';
import { OnboardingController } from '../controllers/onboarding.controller';
import { VerificationProcessDto } from '../dto/verification-process.dto';
import { authMiddleware } from '../middleware/auth';
import { validateDto } from '../middleware/validation';

const router = Router();
const onboardingController = new OnboardingController();

/**
 * @route   GET /v1/verification/status
 * @desc    Get user's verification/onboarding status
 * @access  Private
 */
router.get('/status', authMiddleware, onboardingController.getVerificationStatus);

/**
 * @route   POST /v1/verification/process
 * @desc    Process verification status change
 * @access  Private
 */
router.post(
  '/process',
  authMiddleware,
  validateDto(VerificationProcessDto),
  onboardingController.processVerification,
);

export default router;
