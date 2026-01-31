import { AsyncLocalStorage } from 'async_hooks';
import pino from 'pino';
import config from '../config';

export interface RequestContext {
  requestId: string;
  userId?: string;
}

// AsyncLocalStorage for request context
export const requestContextStorage = new AsyncLocalStorage<RequestContext>();

// Create base logger
const baseLogger = pino({
  level: config.nodeEnv === 'development' ? 'debug' : 'info',
  ...(config.nodeEnv === 'development' && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    },
  }),
});

/**
 * Get the current request context from AsyncLocalStorage
 */
export const getRequestContext = (): RequestContext | undefined => {
  return requestContextStorage.getStore();
};

/**
 * Get a child logger with request context (requestId, userId)
 * If no context is available, returns the base logger
 */
export const getLogger = (): pino.Logger => {
  const context = getRequestContext();

  if (!context) {
    return baseLogger;
  }

  const childLogger = baseLogger.child({
    requestId: context.requestId,
    ...(context.userId && { userId: context.userId }),
  });

  return childLogger;
};

/**
 * Run a function within a request context
 */
export const runWithContext = <T>(context: RequestContext, fn: () => T): T => {
  return requestContextStorage.run(context, fn);
};

/**
 * Update the current request context with userId
 * This should be called after authentication
 */
export const setUserId = (userId: string): void => {
  const context = getRequestContext();
  if (context) {
    context.userId = userId;
  }
};

export default baseLogger;
