import { hash } from 'bcrypt';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  password!: string;

  @Column({ type: 'varchar', length: 255 })
  fullName!: string;

  @Column({ type: 'date' })
  dob!: Date;

  @Column({ type: 'varchar', length: 100 })
  nationality!: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;

  /**
   * Hash password using bcrypt
   * @param plainPassword - Plain text password to hash
   * @returns Hashed password
   */
  static async hashPassword(plainPassword: string): Promise<string> {
    const saltRounds = 10;
    return hash(plainPassword, saltRounds);
  }

  /**
   * Hash and set password
   * @param plainPassword - Plain text password to hash and set
   */
  async setPassword(plainPassword: string): Promise<void> {
    this.password = await User.hashPassword(plainPassword);
  }
}
