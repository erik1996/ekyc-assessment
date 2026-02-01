import { Request, Response } from 'express';
import { OnboardingSubmitDto } from '../dto/onboarding-submit.dto';
import { VerificationProcessDto } from '../dto/verification-process.dto';
import { OnboardingStatus } from '../entities/onboarding.entity';
import { OnboardingService } from '../services/onboarding.service';

export class OnboardingController {
  private onboardingService: OnboardingService;

  constructor() {
    this.onboardingService = OnboardingService.getInstance();
  }

  /**
   * Submit onboarding endpoint
   * POST /v1/onboarding/submit
   */
  submit = async (req: Request, res: Response): Promise<void> => {
    const userId = req.userId!;
    const onboardingDto = req.body as OnboardingSubmitDto;

    const onboarding = await this.onboardingService.submitOnboarding({
      userId,
      profile: onboardingDto.draft.profile,
      document: onboardingDto.draft.document,
      address: onboardingDto.draft.address,
      consents: onboardingDto.draft.consents,
    });

    res.json({
      submissionId: onboarding.id,
      status: onboarding.status,
      refNumber: onboarding.refNumber,
      createdAt: onboarding.createdAt,
    });
  };

  /**
   * Get verification status endpoint
   * GET /v1/verification/status
   */
  getVerificationStatus = async (req: Request, res: Response): Promise<void> => {
    const userId = req.userId!;

    const onboarding = await this.onboardingService.getOnboardingStatus(userId);

    // If no onboarding exists, return NOT_STARTED status
    if (!onboarding) {
      res.json({
        status: OnboardingStatus.NOT_STARTED,
        updatedAt: new Date().toISOString(),
        details: {
          reasons: [],
        },
      });
      return;
    }

    // Ensure details has reasons array
    const details = onboarding.details || {};
    const reasons = Array.isArray(details.reasons) ? details.reasons : [];

    res.json({
      status: onboarding.status,
      updatedAt: onboarding.updatedAt.toISOString(),
      details: {
        ...details,
        reasons,
      },
    });
  };

  /**
   * Process verification status change endpoint
   * POST /v1/verification/process
   */
  processVerification = async (req: Request, res: Response): Promise<void> => {
    const processDto = req.body as VerificationProcessDto;

    const onboarding = await this.onboardingService.processVerification(
      processDto.refNumber,
      processDto.status,
    );

    res.json({
      status: onboarding.status,
      updatedAt: onboarding.updatedAt.toISOString(),
      refNumber: onboarding.refNumber,
    });
  };
}
