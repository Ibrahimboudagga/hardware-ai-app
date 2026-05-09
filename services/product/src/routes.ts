/**
 * Product Service Express routes.
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';
import type { ProductService } from './service.js';

export function createProductRoutes(productService: ProductService): Router {
  const router = Router();

  // Search products
  router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { text, page, pageSize, storeId, language, category, brand, priceMin, priceMax, inStock } = req.query;
      const result = await productService.search({
        text: text as string,
        page: parseInt(page as string) || 1,
        pageSize: parseInt(pageSize as string) || 20,
        storeId: storeId as string,
        language: (language as any) || 'en',
        filters: {
          category: category ? (Array.isArray(category) ? category as string[] : [category as string]) : undefined,
          brand: brand ? (Array.isArray(brand) ? brand as string[] : [brand as string]) : undefined,
          priceMin: priceMin ? parseFloat(priceMin as string) : undefined,
          priceMax: priceMax ? parseFloat(priceMax as string) : undefined,
          inStock: inStock === 'true',
          storeId: storeId as string,
        },
      });
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  // Get product by barcode
  router.get('/barcode/:code', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await productService.getByBarcode(req.params.code);
      res.json({ data: product });
    } catch (error) {
      next(error);
    }
  });

  // Get product by ID
  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await productService.getById(req.params.id);
      res.json({ data: product });
    } catch (error) {
      next(error);
    }
  });

  // Create product (admin)
  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await productService.create(req.body);
      res.status(201).json({ data: product });
    } catch (error) {
      next(error);
    }
  });

  // Update product (admin)
  router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await productService.update(req.params.id, req.body);
      res.json({ data: product });
    } catch (error) {
      next(error);
    }
  });

  // Delete product (admin)
  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      await productService.delete(req.params.id);
      res.json({ data: { success: true } });
    } catch (error) {
      next(error);
    }
  });

  // Bulk import
  router.post('/import', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const csvContent = req.body.csv;
      if (!csvContent) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'CSV content is required.');
      }
      const result = await productService.bulkImport(csvContent);
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  // Categories
  router.get('/categories/list', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await productService.getCategories();
      res.json({ data: categories });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
