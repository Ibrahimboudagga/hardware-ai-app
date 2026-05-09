/**
 * Product Service Express application setup.
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { Pool } from 'pg';
import { AppError, ErrorCode, formatErrorResponse } from '@hardware-store/shared-utils';
import type { ErrorResponse } from '@hardware-store/shared-types';
import { ProductRepository } from './repository.js';
import { ProductService } from './service.js';
import { createProductRoutes } from './routes.js';
import type { ProductConfig } from './config.js';

export function createApp(pool: Pool, config: ProductConfig) {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'product', timestamp: new Date().toISOString() });
  });

  const repository = new ProductRepository(pool);
  const productService = new ProductService(repository, config);

  app.use('/products', createProductRoutes(productService));

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    let errorResponse: ErrorResponse;
    if (err instanceof AppError) {
      errorResponse = err.toResponse();
    } else {
      console.error('Unhandled error:', err.message);
      errorResponse = formatErrorResponse(ErrorCode.INTERNAL_ERROR, 'An unexpected error occurred.');
    }
    res.status(errorResponse.statusCode).json(errorResponse);
  });

  return { app, productService, repository };
}
