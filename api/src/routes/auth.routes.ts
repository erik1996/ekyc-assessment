import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { validateDto } from '../middleware/validation';

const router = Router();
const authController = new AuthController();

/**
 * @route   POST /v1/auth/login
 * @desc    Sign in user
 * @access  Public
 */
router.post('/login', validateDto(LoginDto), authController.signIn);

/**
 * @route   POST /v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', validateDto(RefreshTokenDto), authController.refreshToken);

export default router;
