# eKYC Assessment - Fullstack Application

A comprehensive eKYC (Electronic Know Your Customer) onboarding application with a backend API and mobile app.

## 📋 Table of Contents

- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)

## 🛠 Technologies Used

### Backend (API)
- **Runtime**: Node.js
- **Framework**: Express.js 5.x
- **Language**: TypeScript (strict mode)
- **ORM**: TypeORM
- **Database**: PostgreSQL 15
- **Authentication**: JWT (access + refresh tokens)
- **Validation**: class-validator + class-transformer
- **Logging**: Pino
- **Password Hashing**: bcrypt
- **Containerization**: Docker & Docker Compose

### Mobile App
- **Framework**: Expo ~54
- **Language**: TypeScript (strict mode)
- **UI Library**: React Native 0.81.5
- **React**: 19.1.0
- **State Management**: Zustand (with persistence)
- **Server State**: TanStack React Query
- **Forms**: react-hook-form + Zod
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **HTTP Client**: Axios
- **Storage**: 
  - AsyncStorage (Zustand persist)
  - expo-secure-store (session/tokens)
- **Icons**: @expo/vector-icons (Ionicons)

## 📁 Project Structure

```
ekyc-assessment/
├── api/                          # Backend API
│   ├── src/
│   │   ├── cli/                  # CLI scripts (migrations)
│   │   ├── config/               # Configuration files
│   │   ├── constants/            # App constants (error codes, status transitions)
│   │   ├── controllers/          # Route controllers
│   │   ├── dto/                  # Data Transfer Objects (validation)
│   │   ├── entities/             # TypeORM entities
│   │   ├── middleware/           # Express middleware
│   │   ├── migrations/           # Database migrations
│   │   ├── routes/               # API routes
│   │   ├── seed/                 # Database seed script
│   │   ├── services/             # Business logic services
│   │   ├── types/                # TypeScript type definitions
│   │   ├── utils/                # Utility functions
│   │   └── index.ts              # Application entry point
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/                       # Mobile App (Expo/React Native)
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   └── Stepper.tsx
│   │   ├── config/               # App configuration
│   │   │   └── api.ts
│   │   ├── constants/           # App constants
│   │   │   └── index.ts
│   │   ├── hooks/                # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useCurrentUser.ts
│   │   │   ├── useOnboarding.ts
│   │   │   ├── useSessionCheck.ts
│   │   │   └── useTheme.ts
│   │   ├── lib/                  # Library configurations
│   │   │   └── queryClient.ts
│   │   ├── navigation/           # Navigation setup
│   │   │   ├── AppNavigator.tsx
│   │   │   ├── MainTabs.tsx
│   │   │   └── theme.ts
│   │   ├── schemas/              # Zod validation schemas
│   │   │   ├── auth.ts
│   │   │   └── onboarding.ts
│   │   ├── screens/               # Screen components
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── OnboardingScreen.tsx
│   │   │   ├── SettingsScreen.tsx
│   │   │   └── onboarding/      # Onboarding step screens
│   │   ├── services/             # API service layer
│   │   │   ├── apiClient.ts
│   │   │   ├── auth.api.ts
│   │   │   ├── base.api.ts
│   │   │   └── onboarding.api.ts
│   │   ├── stores/               # Zustand stores
│   │   │   ├── authStore.ts
│   │   │   ├── onboardingStore.ts
│   │   │   └── themeStore.ts
│   │   ├── theme/                # Theme configuration
│   │   │   └── colors.ts
│   │   ├── types/                # TypeScript types
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   ├── index.ts
│   │   │   └── navigation.ts
│   │   └── utils/                # Utility functions
│   │       ├── auth.ts
│   │       ├── date.ts
│   │       ├── errors.ts
│   │       ├── id.ts
│   │       ├── keyboard.ts
│   │       └── logger.ts
│   ├── App.tsx                   # Root component
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml            # Docker Compose configuration
├── package.json                  # Root package.json (if using monorepo)
└── README.md                     # This file
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Docker** and **Docker Compose**
- **Expo CLI** (for mobile app development)
  ```bash
  npm install -g expo-cli
  ```
- **Git**

## 🚀 Setup Instructions

Follow these steps in order to set up and run the application:

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd ekyc-assessment
```

### Step 2: Install Dependencies

#### Install Backend Dependencies

```bash
cd api
npm install
```

#### Install Mobile App Dependencies

```bash
cd ../mobile
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3005
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=ekyc_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ACCESS_TOKEN_EXPIRY_MINUTES=15
REFRESH_TOKEN_EXPIRY_DAYS=7

# Mobile App API Configuration (for mobile/.env)
EXPO_PUBLIC_API_URL=http://localhost:3005
EXPO_PUBLIC_API_VERSION=v1
```

**Note**: For the mobile app, create a `.env` file in the `mobile/` directory with `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_API_VERSION`.

### Step 4: Start PostgreSQL Database

Start the PostgreSQL database using Docker Compose:

```bash
# From the root directory
docker-compose up -d
```

This will:
- Start a PostgreSQL 15 container
- Create a database named `ekyc_db`
- Expose PostgreSQL on port `5432`
- Persist data in a Docker volume

Verify the database is running:

```bash
docker-compose ps
```

### Step 5: Run Database Migrations

Run the TypeORM migrations to create the database schema:

```bash
cd api
npm run migration:run
```

This will create the following tables:
- `user` - User accounts
- `onboarding` - Onboarding applications

### Step 6: Seed the Database

Populate the database with initial test data:

```bash
cd api
npm run seed
```

This creates two test users:
- `user1@example.com` / `password123`
- `user2@example.com` / `password123`

### Step 7: Start the API Server

Start the backend API in development mode:

```bash
cd api
npm run dev
```

The API server will start on `http://localhost:3005`

You should see:
```
Database connection established
Server started successfully on port 3005
```

### Step 8: Start the Mobile App

In a new terminal, start the Expo development server:

```bash
cd mobile
npm start
```

This will:
- Start the Expo development server
- Display a QR code in the terminal
- Open Expo DevTools in your browser

#### Running on iOS Simulator

```bash
cd mobile
npm run ios
```

#### Running on Android Emulator

```bash
cd mobile
npm run android
```

#### Running on Web

```bash
cd mobile
npm run web
```

**Note**: Make sure your mobile device/emulator can reach `http://localhost:3005`. For physical devices, you may need to use your computer's local IP address instead of `localhost`.

## 🔧 Environment Variables

### Backend (.env in root)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | API server port | `3005` | Yes |
| `NODE_ENV` | Environment (development/production) | `development` | Yes |
| `DB_HOST` | PostgreSQL host | `localhost` | Yes |
| `DB_PORT` | PostgreSQL port | `5432` | Yes |
| `DB_USERNAME` | Database username | `postgres` | Yes |
| `DB_PASSWORD` | Database password | - | Yes |
| `DB_NAME` | Database name | `ekyc_db` | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | - | Yes |
| `ACCESS_TOKEN_EXPIRY_MINUTES` | Access token expiry (minutes) | `15` | Yes |
| `REFRESH_TOKEN_EXPIRY_DAYS` | Refresh token expiry (days) | `7` | Yes |

### Mobile App (.env in mobile/)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `EXPO_PUBLIC_API_URL` | Backend API base URL | - | Yes |
| `EXPO_PUBLIC_API_VERSION` | API version | `v1` | No |

## 🏃 Running the Application

### Quick Start (All Services)

```bash
# Terminal 1: Start database
docker-compose up -d

# Terminal 2: Run migrations and seed
cd api
npm run migration:run
npm run seed
npm run dev

# Terminal 3: Start mobile app
cd mobile
npm start
```

### Development Commands

#### Backend (API)

```bash
cd api

# Development mode (with hot reload)
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Database migrations
npm run migration:run      # Run pending migrations
npm run migration:revert    # Revert last migration
npm run migration:show     # Show migration status
npm run migration:generate  # Generate new migration
npm run migration:create   # Create empty migration

# Seed database
npm run seed
```

#### Mobile App

```bash
cd mobile

# Start Expo dev server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on web
npm run web

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

## 📡 API Endpoints

### Base URL
```
http://localhost:3005/v1
```

### Authentication Endpoints

#### POST `/v1/auth/login`
Login with email and password.

**Request:**
```json
{
  "email": "user1@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user1@example.com",
    "fullName": "John Doe"
  },
  "session": {
    "accessToken": "jwt-token",
    "refreshToken": "refresh-token",
    "expiresAt": "2024-01-01T00:15:00.000Z"
  }
}
```

#### POST `/v1/auth/refresh`
Refresh access token using refresh token.

**Request:**
```json
{
  "refreshToken": "refresh-token"
}
```

#### GET `/v1/me`
Get current user information (requires authentication).

### Onboarding Endpoints

#### POST `/v1/onboarding/submit`
Submit onboarding application (requires authentication).

**Request:**
```json
{
  "draft": {
    "profile": {
      "fullName": "John Doe",
      "dob": "1990-01-15",
      "nationality": "US"
    },
    "document": {
      "documentType": "Passport",
      "documentNumber": "AB123456"
    },
    "address": {
      "addressLine": "123 Main Street",
      "city": "New York",
      "country": "USA"
    },
    "consents": {
      "termsAccepted": true
    }
  }
}
```

**Response:**
```json
{
  "submissionId": "uuid",
  "status": "IN_PROGRESS",
  "refNumber": "REF-abc12345-1234567890-abcdef",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Verification Endpoints

#### GET `/v1/verification/status`
Get user's verification status (requires authentication).

**Response:**
```json
{
  "status": "IN_PROGRESS",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "details": {
    "reasons": []
  }
}
```

#### POST `/v1/verification/process`
Process verification status change (requires authentication).

**Request:**
```json
{
  "refNumber": "REF-abc12345-1234567890-abcdef",
  "status": "MANUAL_REVIEW"
}
```

**Response:**
```json
{
  "status": "MANUAL_REVIEW",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "refNumber": "REF-abc12345-1234567890-abcdef"
}
```

**Valid Status Transitions:**
- `IN_PROGRESS` → `MANUAL_REVIEW`
- `MANUAL_REVIEW` → `APPROVED` or `REJECTED`
- `NOT_STARTED`, `APPROVED`, `REJECTED` → No transitions allowed

## 🧪 Testing

### Backend API Testing

```bash
cd api

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### API Testing Script

The project includes a bash script for manual API testing:

```bash
cd api
chmod +x test-api.sh
./test-api.sh
```

Or use the provided curl commands in `API_TESTING.md`.

## 📝 Additional Notes

### Database Management

- **Stop database**: `docker-compose down`
- **Stop and remove volumes**: `docker-compose down -v`
- **View database logs**: `docker-compose logs postgres`
- **Access PostgreSQL CLI**: 
  ```bash
  docker exec -it ekyc-postgres psql -U postgres -d ekyc_db
  ```

### Mobile App Development

- For iOS development, you need Xcode installed (macOS only)
- For Android development, you need Android Studio installed
- Use Expo Go app on your physical device to test without building
- For production builds, use EAS Build or build locally

### Troubleshooting

1. **Database connection errors**: Ensure Docker is running and PostgreSQL container is up
2. **Port already in use**: Change the PORT in `.env` or stop the conflicting service
3. **Migration errors**: Ensure database is running and credentials are correct
4. **Mobile app can't connect to API**: 
   - Check `EXPO_PUBLIC_API_URL` in `mobile/.env`
   - For physical devices, use your computer's local IP instead of `localhost`
   - Ensure API server is running and accessible

## 📄 License

ISC
