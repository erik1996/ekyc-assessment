import { ErrorCode, ErrorStatusMap } from '../constants/errorCodes';
import type { ErrorDetails } from '../types/errors';

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: ErrorDetails;

  constructor(code: ErrorCode, message: string, details?: ErrorDetails) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = ErrorStatusMap[code];
    this.details = details;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(ErrorCode.VALIDATION_ERROR, message, fieldErrors ? { fieldErrors } : undefined);
    this.name = 'ValidationError';
  }
}

export class InvalidCredentialsError extends AppError {
  constructor(message = 'Invalid email or password') {
    super(ErrorCode.INVALID_CREDENTIALS, message);
    this.name = 'InvalidCredentialsError';
  }
}

export class TokenExpiredError extends AppError {
  constructor(message = 'Token has expired') {
    super(ErrorCode.TOKEN_EXPIRED, message);
    this.name = 'TokenExpiredError';
  }
}

export class TokenInvalidError extends AppError {
  constructor(message = 'Invalid token') {
    super(ErrorCode.TOKEN_INVALID, message);
    this.name = 'TokenInvalidError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access') {
    super(ErrorCode.UNAUTHORIZED, message);
    this.name = 'UnauthorizedError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(ErrorCode.NOT_FOUND, message);
    this.name = 'NotFoundError';
  }
}

export class InternalError extends AppError {
  constructor(message = 'Internal server error') {
    super(ErrorCode.INTERNAL_ERROR, message);
    this.name = 'InternalError';
  }
}
