import path from 'path';
import { DataSource, DataSourceOptions } from 'typeorm';
import config from './index';

// Get the directory paths
const entitiesPath = path.resolve(__dirname, '../entities');
const migrationsPath = path.resolve(__dirname, '../migrations');

// TypeORM configuration
const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,

  // Entities - load all entity files from the entities folder
  entities: [`${entitiesPath}/**/*.entity.ts`, `${entitiesPath}/**/*.entity.js`],

  // Migrations - load all migration files from the migrations folder
  migrations: [`${migrationsPath}/**/*.ts`, `${migrationsPath}/**/*.js`],

  // Synchronization (disable in production, use migrations instead)
  synchronize: config.nodeEnv === 'development',

  // Logging
  logging: config.nodeEnv === 'development',

  // Migration settings
  migrationsTableName: 'migrations',
  migrationsRun: false, // Set to true if you want migrations to run automatically on app start

  // SSL (for production databases)
  ssl: config.nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
};

// Create and export the DataSource instance
export const AppDataSource = new DataSource(dataSourceOptions);

// Initialize the database connection
export const initializeDatabase = async (): Promise<void> => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('Database connection established successfully');
    }
  } catch (error) {
    console.error('Error during database initialization:', error);
    throw error;
  }
};

// Close the database connection
export const closeDatabase = async (): Promise<void> => {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('Database connection closed');
    }
  } catch (error) {
    console.error('Error closing database connection:', error);
    throw error;
  }
};

export default AppDataSource;
