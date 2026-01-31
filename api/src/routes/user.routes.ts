import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const userController = new UserController();

/**
 * @route   GET /v1/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', authMiddleware, userController.getMe);

export default router;
