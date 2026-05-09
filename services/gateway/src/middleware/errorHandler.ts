/**
 * Error handling middleware
 * Catches all errors and formats them as consistent ErrorResponse objects.
 */

import type { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCode, formatErrorResponse } from '@hardware-store/shared-utils';
import type { ErrorResponse } from '@hardware-store/shared-types';

export function createErrorHandlerMiddleware() {
  return (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    let errorResponse: ErrorResponse;

    if (err instanceof AppError) {
      errorResponse = err.toResponse();
    } else {
      // Unknown errors - don't leak internal details
      console.error('Unhandled error:', err.message, err.stack);
      errorResponse = formatErrorResponse(
        ErrorCode.INTERNAL_ERROR,
        'An unexpected error occurred. Please try again later.'
      );
    }

    res.status(errorResponse.statusCode).json(errorResponse);
  };
}
