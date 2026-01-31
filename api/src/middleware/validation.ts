import { plainToInstance } from 'class-transformer';
import { validate, ValidationError, ValidatorOptions } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import { ValidationError as AppValidationError } from '../utils/errors';

export interface ValidationOptions {
  body?: boolean;
  query?: boolean;
  params?: boolean;
  whitelist?: boolean;
  forbidNonWhitelisted?: boolean;
  transform?: boolean;
  validatorOptions?: ValidatorOptions;
}

/**
 * Validation middleware factory
 * Creates a middleware that validates request data against a DTO class
 *
 * @param dtoClass - The DTO class to validate against
 * @param options - Validation options
 * @returns Express middleware function
 *
 * @example
 * // Validate request body
 * router.post('/users', validateDto(CreateUserDto), createUser);
 *
 * @example
 * // Validate query parameters
 * router.get('/users', validateDto(GetUsersQueryDto, { query: true }), getUsers);
 *
 * @example
 * // Validate multiple sources
 * router.put('/users/:id', validateDto(UpdateUserDto, { body: true, params: true }), updateUser);
 */
export const validateDto = <T extends object>(
  dtoClass: new () => T,
  options: ValidationOptions = {},
): ((req: Request, res: Response, next: NextFunction) => Promise<void>) => {
  const {
    body = true,
    query = false,
    params = false,
    whitelist = true,
    forbidNonWhitelisted = true,
    transform = true,
    validatorOptions = {},
  } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const allErrors: ValidationError[] = [];

      // Validate body
      if (body) {
        const bodyDto = plainToInstance(dtoClass, req.body, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        });

        const bodyErrors = await validate(bodyDto, {
          whitelist,
          forbidNonWhitelisted,
          ...validatorOptions,
        });

        if (bodyErrors.length > 0) {
          allErrors.push(...bodyErrors);
        } else if (transform) {
          req.body = bodyDto as unknown as Request['body'];
        }
      }

      // Validate query
      if (query) {
        const queryDto = plainToInstance(dtoClass, req.query, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        });

        const queryErrors = await validate(queryDto, {
          whitelist,
          forbidNonWhitelisted,
          ...validatorOptions,
        });

        if (queryErrors.length > 0) {
          allErrors.push(...queryErrors);
        } else if (transform) {
          req.query = queryDto as unknown as Request['query'];
        }
      }

      // Validate params
      if (params) {
        const paramsDto = plainToInstance(dtoClass, req.params, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        });

        const paramsErrors = await validate(paramsDto, {
          whitelist,
          forbidNonWhitelisted,
          ...validatorOptions,
        });

        if (paramsErrors.length > 0) {
          allErrors.push(...paramsErrors);
        } else if (transform) {
          req.params = paramsDto as unknown as Request['params'];
        }
      }

      // If there are validation errors, throw them
      if (allErrors.length > 0) {
        // Transform validation errors to field errors
        const fieldErrors: Record<string, string> = {};
        const processError = (error: ValidationError, prefix = ''): void => {
          const fieldPath = prefix ? `${prefix}.${error.property}` : error.property;

          if (error.constraints) {
            const firstConstraint = Object.values(error.constraints)[0];
            if (firstConstraint) {
              fieldErrors[fieldPath] = firstConstraint;
            }
          }

          if (error.children && error.children.length > 0) {
            error.children.forEach((child) => {
              processError(child, fieldPath);
            });
          }
        };

        allErrors.forEach((error) => {
          processError(error);
        });

        throw new AppValidationError('Validation failed', fieldErrors);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
