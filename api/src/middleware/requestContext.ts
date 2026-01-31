import { randomBytes } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { getLogger, runWithContext } from '../utils/logger';

const REQUEST_ID_HEADER = 'x-request-id';

/**
 * Generate a request ID in the format: req-{timestamp}-{random}
 * @returns Request ID string
 */
const generateRequestId = (): string => {
  const timestamp = Date.now();
  const random = randomBytes(8).toString('hex');
  return `req-${timestamp}-${random}`;
};

/**
 * Request context middleware
 * - Extracts or generates x-request-id header
 * - Sets x-request-id in request and response headers
 * - Creates AsyncLocalStorage context with request ID
 * - Attaches child logger with request ID to request object
 */
export const requestContextMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // Get request ID from header or generate a new one
  const requestId = (req.headers[REQUEST_ID_HEADER] as string) || generateRequestId();

  req.headers[REQUEST_ID_HEADER] = requestId;

  // Set request ID in response header
  res.setHeader(REQUEST_ID_HEADER, requestId);

  // Run the request within AsyncLocalStorage context
  runWithContext({ requestId }, () => {
    // Create child logger with request ID and attach to request
    req.log = getLogger();

    next();
  });
};
