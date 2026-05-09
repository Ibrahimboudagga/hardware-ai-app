/**
 * Auth Service Express routes.
 * Defines all HTTP endpoints for authentication and user management.
 */

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCode, isValidEmail, isValidPhone, checkPasswordStrength, isNonEmptyString } from '@hardware-store/shared-utils';
import type { AuthService } from './service.js';
import type { Role } from '@hardware-store/shared-types';

export function createAuthRoutes(authService: AuthService): Router {
  const router = Router();

  // --- Registration ---

  router.post('/register/email', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name, language } = req.body;

      if (!email || !isValidEmail(email)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid email address is required.');
      }
      if (!password) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Password is required.');
      }
      const strength = checkPasswordStrength(password);
      if (!strength.valid) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, strength.errors[0], { errors: strength.errors });
      }
      if (!name || !isNonEmptyString(name)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Name is required.');
      }

      const result = await authService.registerWithEmail({ email, password, name, language });
      res.status(201).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  router.post('/register/phone', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone, name, language } = req.body;

      if (!phone || !isValidPhone(phone)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid phone number is required.');
      }
      if (!name || !isNonEmptyString(name)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Name is required.');
      }

      const result = await authService.registerWithPhone({ phone, name, language });
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  router.post('/verify-phone', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, sessionId } = req.body;

      if (!code || !sessionId) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Verification code and session ID are required.');
      }

      const result = await authService.verifyPhone(code, sessionId);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  // --- OAuth ---

  router.post('/oauth/google', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { idToken } = req.body;

      if (!idToken) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Google ID token is required.');
      }

      const result = await authService.authenticateGoogle(idToken);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  router.post('/oauth/apple', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { identityToken } = req.body;

      if (!identityToken) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Apple identity token is required.');
      }

      const result = await authService.authenticateApple(identityToken);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  // --- Token management ---

  router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Refresh token is required.');
      }

      const result = await authService.refreshToken(refreshToken);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  router.post('/revoke', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Refresh token is required.');
      }

      await authService.revokeToken(refreshToken);
      res.status(200).json({ data: { success: true } });
    } catch (error) {
      next(error);
    }
  });

  // --- Staff authentication ---

  router.post('/staff/login', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!email || !isValidEmail(email)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid email address is required.');
      }
      if (!password) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Password is required.');
      }

      const result = await authService.authenticateStaff(email, password);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  router.post('/staff/pin', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId, pin } = req.body;

      if (!userId) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'User ID is required.');
      }
      if (!pin || !/^\d{4}$/.test(pin)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid 4-digit PIN is required.');
      }

      const result = await authService.verifyPin(userId, pin);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  // --- Profile ---

  router.put('/profile', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new AppError(ErrorCode.UNAUTHORIZED, 'Authentication required.');
      }

      const { name, language, avatarUrl } = req.body;
      const result = await authService.updateProfile(userId, { name, language, avatarUrl });
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  // --- Addresses ---

  router.get('/addresses', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new AppError(ErrorCode.UNAUTHORIZED, 'Authentication required.');
      }

      const addresses = await authService.getAddresses(userId);
      res.status(200).json({ data: addresses });
    } catch (error) {
      next(error);
    }
  });

  router.post('/addresses', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new AppError(ErrorCode.UNAUTHORIZED, 'Authentication required.');
      }

      const { addressLine1, city, country } = req.body;
      if (!addressLine1 || !city || !country) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Address line 1, city, and country are required.');
      }

      const address = await authService.addAddress(userId, req.body);
      res.status(201).json({ data: address });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export function createAdminRoutes(authService: AuthService): Router {
  const router = Router();

  // --- User management (admin only) ---

  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const requestingUser = (req as any).user;
      if (!requestingUser || requestingUser.role !== 'admin') {
        throw new AppError(ErrorCode.FORBIDDEN, 'Admin access required.');
      }

      const { email, name, role, storeId, password } = req.body;

      if (!email || !isValidEmail(email)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid email address is required.');
      }
      if (!name || !isNonEmptyString(name)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Name is required.');
      }
      if (!password) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'Password is required.');
      }
      const validRoles: Role[] = ['customer', 'trade', 'staff', 'manager', 'admin'];
      if (!role || !validRoles.includes(role)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid role is required.');
      }

      const result = await authService.createUser({ email, name, role, storeId, password });
      res.status(201).json({ data: result });
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id/role', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const requestingUser = (req as any).user;
      if (!requestingUser || requestingUser.role !== 'admin') {
        throw new AppError(ErrorCode.FORBIDDEN, 'Admin access required.');
      }

      const { id } = req.params;
      const { role, storeId } = req.body;

      const validRoles: Role[] = ['customer', 'trade', 'staff', 'manager', 'admin'];
      if (!role || !validRoles.includes(role)) {
        throw new AppError(ErrorCode.VALIDATION_ERROR, 'A valid role is required.');
      }

      await authService.assignRole(id, role, storeId);
      res.status(200).json({ data: { success: true } });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
