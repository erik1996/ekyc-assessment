import { ValidationError } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import config from '../config';
import { ErrorCode } from '../constants/errorCodes';
import type { ApiErrorResponse, FieldError } from '../types/errors';
import { AppError } from '../utils/errors';
import { getLogger } from '../utils/logger';

/**
 * Transform class-validator ValidationError array to field errors object
 */
const transformValidationErrors = (errors: ValidationError[]): FieldError => {
  const fieldErrors: FieldError = {};

  const processError = (error: ValidationError, prefix = ''): void => {
    const fieldPath = prefix ? `${prefix}.${error.property}` : error.property;

    if (error.constraints) {
      // Take the first constraint message for each field
      const firstConstraint = Object.values(error.constraints)[0];
      if (firstConstraint) {
        fieldErrors[fieldPath] = firstConstraint;
      }
    }

    // Handle nested validation errors
    if (error.children && error.children.length > 0) {
      error.children.forEach((child) => {
        processError(child, fieldPath);
      });
    }
  };

  errors.forEach((error) => {
    processError(error);
  });

  return fieldErrors;
};

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Get logger from request or use getLogger utility
  const log = req.log || getLogger();

  // Base request information to include in all errors
  const requestInfo = {
    path: req.path,
    method: req.method,
  };

  // Handle AppError instances
  if (err instanceof AppError) {
    // Log warning for custom errors
    log.warn(
      {
        errorCode: err.code,
        statusCode: err.statusCode,
        message: err.message,
        details: err.details,
        ...requestInfo,
      },
      'Application error occurred',
    );

    const response: ApiErrorResponse = {
      error: {
        code: err.code,
        message: err.message,
        details: {
          ...requestInfo,
          ...(err.details && err.details),
        },
      },
    };

    res.status(err.statusCode).json(response);
    return;
  }

  // Handle array of class-validator ValidationError
  if (Array.isArray(err) && err.length > 0 && err[0] instanceof ValidationError) {
    const fieldErrors = transformValidationErrors(err);

    const response: ApiErrorResponse = {
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: {
          ...requestInfo,
          fieldErrors,
        },
      },
    };

    res.status(400).json(response);
    return;
  }

  // Handle single class-validator ValidationError
  if (err instanceof ValidationError) {
    const fieldErrors = transformValidationErrors([err]);

    const response: ApiErrorResponse = {
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: {
          ...requestInfo,
          fieldErrors,
        },
      },
    };

    res.status(400).json(response);
    return;
  }

  // Handle unknown errors
  const error = err;

  // Log error with all parameters for unknown errors
  log.error(
    {
      errorName: error.name,
      errorMessage: error.message,
      errorStack: error.stack,
      ...requestInfo,
      ...(error instanceof Error && {
        // Include any additional error properties
        ...Object.keys(error).reduce(
          (acc, key) => {
            if (!['name', 'message', 'stack'].includes(key)) {
              acc[key] = (error as unknown as Record<string, unknown>)[key];
            }
            return acc;
          },
          {} as Record<string, unknown>,
        ),
      }),
    },
    'Unhandled error occurred',
  );

  const response: ApiErrorResponse = {
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message:
        config.nodeEnv === 'production'
          ? 'An internal server error occurred'
          : error.message || 'An internal server error occurred',
      details: requestInfo,
    },
  };

  res.status(500).json(response);
};
