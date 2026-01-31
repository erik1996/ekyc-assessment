import { Router } from 'express';
import { OnboardingController } from '../controllers/onboarding.controller';
import { OnboardingSubmitDto } from '../dto/onboarding-submit.dto';
import { authMiddleware } from '../middleware/auth';
import { validateDto } from '../middleware/validation';

const router = Router();
const onboardingController = new OnboardingController();

/**
 * @route   POST /v1/onboarding/submit
 * @desc    Submit onboarding application
 * @access  Private
 */
router.post(
  '/submit',
  authMiddleware,
  validateDto(OnboardingSubmitDto),
  onboardingController.submit,
);

export default router;
