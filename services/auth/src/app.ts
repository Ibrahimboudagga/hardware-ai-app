/**
 * Auth Service Express application setup.
 * Exported separately from server start for testing.
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { Pool } from 'pg';
import { AppError, ErrorCode, formatErrorResponse } from '@hardware-store/shared-utils';
import type { ErrorResponse } from '@hardware-store/shared-types';
import { AuthRepository } from './repository.js';
import { AuthService } from './service.js';
import { createAuthRoutes, createAdminRoutes } from './routes.js';
import type { AuthConfig } from './config.js';

export function createApp(pool: Pool, config: AuthConfig) {
  const app = express();

  app.use(express.json());

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'auth', timestamp: new Date().toISOString() });
  });

  // Create service layer
  const repository = new AuthRepository(pool);
  const authService = new AuthService(repository, config);

  // Mount routes
  app.use('/auth', createAuthRoutes(authService));
  app.use('/admin/users', createAdminRoutes(authService));

  // Error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    let errorResponse: ErrorResponse;

    if (err instanceof AppError) {
      errorResponse = err.toResponse();
    } else {
      console.error('Unhandled error:', err.message, err.stack);
      errorResponse = formatErrorResponse(
        ErrorCode.INTERNAL_ERROR,
        'An unexpected error occurred.'
      );
    }

    res.status(errorResponse.statusCode).json(errorResponse);
  });

  return { app, authService, repository };
}
