import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file in the root directory
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

interface Config {
  // Server
  port: number;
  nodeEnv: string;

  // Database
  db: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
  };

  // JWT
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
}

// Validate required environment variables
const requiredEnvVars = [
  'PORT',
  'NODE_ENV',
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_NAME',
  'ACCESS_TOKEN_EXPIRY_MINUTES',
  'REFRESH_TOKEN_EXPIRY_DAYS',
  'JWT_SECRET',
];

const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
}

const config: Config = {
  // Server
  port: parseInt(process.env.PORT!, 10),
  nodeEnv: process.env.NODE_ENV!,

  // Database
  db: {
    host: process.env.DB_HOST!,
    port: parseInt(process.env.DB_PORT!, 10),
    username: process.env.DB_USERNAME!,
    password: process.env.DB_PASSWORD!,
    database: process.env.DB_NAME!,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET!,
    // Format: append 'm' for minutes (e.g., "15" -> "15m")
    expiresIn: `${process.env.ACCESS_TOKEN_EXPIRY_MINUTES!}m`,
    // Format: append 'd' for days (e.g., "7" -> "7d")
    refreshExpiresIn: `${process.env.REFRESH_TOKEN_EXPIRY_DAYS!}d`,
  },
};

export default config;
