import { Request, Response } from 'express';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { AuthService } from '../services/auth.service';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = AuthService.getInstance();
  }

  /**
   * Sign in endpoint
   * POST /v1/auth/login
   */
  signIn = async (req: Request, res: Response): Promise<void> => {
    const log = req.log;
    const loginDto = req.body as LoginDto;

    if (log) {
      log.debug({ email: loginDto.email }, 'Sign in attempt');
    }

    const result = await this.authService.signIn(loginDto.email, loginDto.password);

    res.json({
      user: {
        id: result.user.id,
        email: result.user.email,
        fullName: result.user.fullName,
      },
      session: result.session,
    });
  };

  /**
   * Refresh token endpoint
   * POST /v1/auth/refresh
   */
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    const log = req.log;
    const refreshTokenDto = req.body as RefreshTokenDto;

    if (log) {
      log.debug('Token refresh attempt');
    }

    const session = await this.authService.refreshToken(refreshTokenDto.refreshToken);

    res.json({
      session,
    });
  };
}
