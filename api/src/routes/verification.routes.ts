import { Router } from 'express';
import { OnboardingController } from '../controllers/onboarding.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const onboardingController = new OnboardingController();

/**
 * @route   GET /v1/verification/status
 * @desc    Get user's verification/onboarding status
 * @access  Private
 */
router.get('/status', authMiddleware, onboardingController.getVerificationStatus);

export default router;
