export interface TokenPayload {
  userId: string;
  type: 'access' | 'refresh';
}

export interface SessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

// Re-export error types
export * from './errors';
