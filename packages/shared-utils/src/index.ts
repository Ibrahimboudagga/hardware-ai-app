// Validation utilities
export {
  isValidEmail,
  isValidPhone,
  isValidUUID,
  checkPasswordStrength,
  isValidBarcode,
  isValidSku,
  isPositiveNumber,
  isNonNegativeNumber,
  isNonEmptyString,
} from './validation.js';
export type { PasswordStrengthResult } from './validation.js';

// Formatting utilities
export {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  getLocaleForLanguage,
  getLocalizedText,
  truncateText,
} from './formatting.js';
export type { CurrencyFormatOptions } from './formatting.js';

// Error handling
export {
  AppError,
  ErrorCode,
  isAppError,
  formatErrorResponse,
  getHttpStatusForCode,
} from './errors.js';

// Pagination helpers
export {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  normalizePaginationParams,
  calculateOffset,
  createPaginatedResult,
  hasNextPage,
  hasPreviousPage,
} from './pagination.js';
