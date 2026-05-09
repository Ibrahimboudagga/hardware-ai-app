/**
 * Pagination helpers
 */

import type { PaginatedResult, PaginationParams } from '@hardware-store/shared-types';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export function normalizePaginationParams(params: Partial<PaginationParams>): PaginationParams {
  const page = Math.max(1, Math.floor(params.page ?? DEFAULT_PAGE));
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.floor(params.pageSize ?? DEFAULT_PAGE_SIZE)),
  );
  return { page, pageSize };
}

export function calculateOffset(params: PaginationParams): number {
  return (params.page - 1) * params.pageSize;
}

export function createPaginatedResult<T>(
  data: T[],
  total: number,
  params: PaginationParams,
): PaginatedResult<T> {
  return {
    data,
    total,
    page: params.page,
    pageSize: params.pageSize,
    totalPages: Math.ceil(total / params.pageSize),
  };
}

export function hasNextPage(result: PaginatedResult<unknown>): boolean {
  return result.page < result.totalPages;
}

export function hasPreviousPage(result: PaginatedResult<unknown>): boolean {
  return result.page > 1;
}
