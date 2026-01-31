import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { User } from '../entities/user.entity';
import { NotFoundError } from '../utils/errors';
import { getLogger } from '../utils/logger';

interface UpdateUserProfileData {
  fullName: string;
  dob: string;
  nationality: string;
}

export class UserService {
  private static instance: UserService;
  private userRepository: Repository<User>;
  private log = getLogger();

  private constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  /**
   * Get singleton instance of UserService
   */
  static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  /**
   * Get user by ID (without password)
   */
  async getUserById(userId: string): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      this.log.warn({ userId }, 'User not found');
      throw new NotFoundError('User not found');
    }

    // Return user without password
    const userWithoutPassword = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      dob: user.dob,
      nationality: user.nationality,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return userWithoutPassword as Omit<User, 'password'>;
  }

  /**
   * Update user profile information
   */
  async updateUserProfile(userId: string, data: UpdateUserProfileData): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      this.log.warn({ userId }, 'User not found for profile update');
      throw new NotFoundError('User not found');
    }

    // Update user information
    user.fullName = data.fullName;
    user.dob = new Date(data.dob);
    user.nationality = data.nationality;

    // Save user updates
    const updatedUser = await this.userRepository.save(user);

    this.log.info({ userId }, 'User profile updated successfully');

    return updatedUser;
  }
}
