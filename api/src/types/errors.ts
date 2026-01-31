import { ErrorCode } from '../constants/errorCodes';

export interface FieldError {
  [fieldPath: string]: string;
}

export interface ErrorDetails {
  fieldErrors?: FieldError;
  [key: string]: unknown;
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: ErrorDetails;
  };
}
