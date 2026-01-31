import { AppDataSource } from '../config/database';
import { User } from '../entities/user.entity';

const seedUsers = async (): Promise<void> => {
  try {
    console.log('Starting seed...');

    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('Database connection established');
    }

    const userRepository = AppDataSource.getRepository(User);

    // Check if users already exist
    const existingUsers = await userRepository.count();
    if (existingUsers > 0) {
      console.log('Users already exist, skipping seed');
      await AppDataSource.destroy();
      return;
    }

    // Create first user
    const user1 = new User();
    user1.email = 'user1@example.com';
    user1.fullName = 'John Doe';
    user1.dob = new Date('1990-01-15');
    user1.nationality = 'US';
    await user1.setPassword('password123');

    // Create second user
    const user2 = new User();
    user2.email = 'user2@example.com';
    user2.fullName = 'Jane Smith';
    user2.dob = new Date('1992-05-20');
    user2.nationality = 'UK';
    await user2.setPassword('password123');

    // Save users
    await userRepository.save([user1, user2]);

    console.log('Seed completed successfully!');
    console.log('Created 2 users:');
    console.log(`  - ${user1.email} (${user1.fullName})`);
    console.log(`  - ${user2.email} (${user2.fullName})`);

    // Close database connection
    await AppDataSource.destroy();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error during seed:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
};

// Run seed
void seedUsers();
