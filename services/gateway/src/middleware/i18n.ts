/**
 * i18n middleware
 * Detects language from Accept-Language header or user profile preference.
 * Attaches detected language to the request for downstream services.
 */

import type { Response, NextFunction } from 'express';
import type { Language } from '@hardware-store/shared-types';
import type { AuthenticatedRequest } from './auth.js';

export interface I18nRequest extends AuthenticatedRequest {
  language?: Language;
}

const SUPPORTED_LANGUAGES: Language[] = ['en', 'ar', 'fr'];
const DEFAULT_LANGUAGE: Language = 'en';

/**
 * Parse the Accept-Language header and return the best matching supported language.
 * Supports formats like: "en", "ar-SA", "fr-FR,fr;q=0.9,en;q=0.8"
 */
export function parseAcceptLanguage(header: string | undefined): Language | null {
  if (!header) return null;

  const languages = header
    .split(',')
    .map((part) => {
      const [lang, qPart] = part.trim().split(';');
      const quality = qPart ? parseFloat(qPart.replace('q=', '')) : 1.0;
      const code = lang.trim().split('-')[0].toLowerCase();
      return { code, quality };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { code } of languages) {
    if (SUPPORTED_LANGUAGES.includes(code as Language)) {
      return code as Language;
    }
  }

  return null;
}

export function createI18nMiddleware() {
  return (req: I18nRequest, _res: Response, next: NextFunction): void => {
    // Priority 1: User profile language preference (if authenticated)
    if (req.user?.language && SUPPORTED_LANGUAGES.includes(req.user.language)) {
      req.language = req.user.language;
      next();
      return;
    }

    // Priority 2: Accept-Language header
    const headerLanguage = parseAcceptLanguage(req.headers['accept-language']);
    if (headerLanguage) {
      req.language = headerLanguage;
      next();
      return;
    }

    // Priority 3: Default language
    req.language = DEFAULT_LANGUAGE;
    next();
  };
}
