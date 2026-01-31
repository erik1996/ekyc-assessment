import { Request, Response } from 'express';
import { UserService } from '../services/user.service';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = UserService.getInstance();
  }

  /**
   * Get current user endpoint
   * GET /v1/me
   */
  getMe = async (req: Request, res: Response): Promise<void> => {
    const user = await this.userService.getUserById(req.userId!);

    res.json({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      dob: user.dob,
      nationality: user.nationality,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  };
}
