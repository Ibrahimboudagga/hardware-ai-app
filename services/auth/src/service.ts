/**
 * Auth Service business logic.
 * Handles registration, login, token management, and profile operations.
 */

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import type {
  AuthToken,
  UserProfile,
  EmailRegistration,
  PhoneRegistration,
  VerificationPending,
  ProfileUpdate,
  CreateUserRequest,
  Role,
  Language,
  Address,
} from '@hardware-store/shared-types';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';
import type { AuthRepository } from './repository.js';
import type { AuthConfig } from './config.js';

export class AuthService {
  constructor(
    private repository: AuthRepository,
    private config: AuthConfig
  ) {}

  // --- Registration ---

  async registerWithEmail(data: EmailRegistration): Promise<AuthToken> {
    const existing = await this.repository.findUserByEmail(data.email);
    if (existing) {
      throw new AppError(ErrorCode.USER_ALREADY_EXISTS, 'A user with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, this.config.bcrypt.saltRounds);
    const user = await this.repository.createUser({
      email: data.email,
      passwordHash,
      name: data.name,
      role: 'customer',
      language: data.language || 'en',
    });

    const profile = this.repository.toUserProfile(user);
    return this.generateAuthToken(profile);
  }

  async registerWithPhone(data: PhoneRegistration): Promise<VerificationPending> {
    const existing = await this.repository.findUserByPhone(data.phone);
    if (existing) {
      throw new AppError(ErrorCode.USER_ALREADY_EXISTS, 'A user with this phone number already exists.');
    }

    // Generate a verification code and session
    const sessionId = crypto.randomUUID();
    const code = this.generateVerificationCode();

    // In production, send SMS here. For now, store in memory/cache.
    // The verification code would be sent via SMS gateway.
    // Store session data (in production, use Redis)
    pendingVerifications.set(sessionId, {
      phone: data.phone,
      name: data.name,
      language: data.language || 'en',
      code,
      expiresAt: Date.now() + this.config.verification.codeExpirySeconds * 1000,
    });

    return {
      sessionId,
      expiresIn: this.config.verification.codeExpirySeconds,
    };
  }

  async verifyPhone(code: string, sessionId: string): Promise<AuthToken> {
    const session = pendingVerifications.get(sessionId);
    if (!session) {
      throw new AppError(ErrorCode.INVALID_INPUT, 'Invalid or expired verification session.');
    }

    if (Date.now() > session.expiresAt) {
      pendingVerifications.delete(sessionId);
      throw new AppError(ErrorCode.INVALID_INPUT, 'Verification code has expired.');
    }

    if (session.code !== code) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid verification code.');
    }

    pendingVerifications.delete(sessionId);

    const user = await this.repository.createUser({
      phone: session.phone,
      name: session.name,
      role: 'customer',
      language: session.language,
    });

    const profile = this.repository.toUserProfile(user);
    return this.generateAuthToken(profile);
  }

  // --- OAuth ---

  async authenticateGoogle(idToken: string): Promise<AuthToken> {
    // In production, verify the Google ID token with Google's API
    // For now, decode the token payload (mock verification)
    const decoded = this.decodeOAuthToken(idToken);

    const oauthAccount = await this.repository.findOAuthAccount('google', decoded.sub);
    if (oauthAccount) {
      // Existing user
      const user = await this.repository.findUserById(oauthAccount.user_id);
      if (!user) {
        throw new AppError(ErrorCode.USER_NOT_FOUND, 'User account not found.');
      }
      const profile = this.repository.toUserProfile(user);
      return this.generateAuthToken(profile);
    }

    // New user via Google
    const existingByEmail = decoded.email
      ? await this.repository.findUserByEmail(decoded.email)
      : null;

    if (existingByEmail) {
      // Link Google account to existing user
      await this.repository.createOAuthAccount({
        userId: existingByEmail.id,
        provider: 'google',
        providerUserId: decoded.sub,
      });
      const profile = this.repository.toUserProfile(existingByEmail);
      return this.generateAuthToken(profile);
    }

    // Create new user
    const user = await this.repository.createUser({
      email: decoded.email,
      name: decoded.name || 'Google User',
      role: 'customer',
      language: 'en',
    });

    await this.repository.createOAuthAccount({
      userId: user.id,
      provider: 'google',
      providerUserId: decoded.sub,
    });

    const profile = this.repository.toUserProfile(user);
    return this.generateAuthToken(profile);
  }

  async authenticateApple(identityToken: string): Promise<AuthToken> {
    // In production, verify the Apple identity token with Apple's API
    const decoded = this.decodeOAuthToken(identityToken);

    const oauthAccount = await this.repository.findOAuthAccount('apple', decoded.sub);
    if (oauthAccount) {
      const user = await this.repository.findUserById(oauthAccount.user_id);
      if (!user) {
        throw new AppError(ErrorCode.USER_NOT_FOUND, 'User account not found.');
      }
      const profile = this.repository.toUserProfile(user);
      return this.generateAuthToken(profile);
    }

    // New user via Apple
    const existingByEmail = decoded.email
      ? await this.repository.findUserByEmail(decoded.email)
      : null;

    if (existingByEmail) {
      await this.repository.createOAuthAccount({
        userId: existingByEmail.id,
        provider: 'apple',
        providerUserId: decoded.sub,
      });
      const profile = this.repository.toUserProfile(existingByEmail);
      return this.generateAuthToken(profile);
    }

    const user = await this.repository.createUser({
      email: decoded.email,
      name: decoded.name || 'Apple User',
      role: 'customer',
      language: 'en',
    });

    await this.repository.createOAuthAccount({
      userId: user.id,
      provider: 'apple',
      providerUserId: decoded.sub,
    });

    const profile = this.repository.toUserProfile(user);
    return this.generateAuthToken(profile);
  }

  // --- Token management ---

  async refreshToken(refreshToken: string): Promise<AuthToken> {
    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.repository.findRefreshToken(tokenHash);

    if (!stored) {
      throw new AppError(ErrorCode.UNAUTHORIZED, 'Invalid or expired refresh token.');
    }

    const user = await this.repository.findUserById(stored.user_id);
    if (!user) {
      throw new AppError(ErrorCode.USER_NOT_FOUND, 'User account not found.');
    }

    // Revoke old token and issue new one
    await this.repository.revokeRefreshToken(tokenHash);

    const profile = this.repository.toUserProfile(user);
    return this.generateAuthToken(profile);
  }

  async revokeToken(refreshToken: string): Promise<void> {
    const tokenHash = this.hashToken(refreshToken);
    await this.repository.revokeRefreshToken(tokenHash);
  }

  // --- Staff authentication ---

  async authenticateStaff(email: string, password: string): Promise<AuthToken> {
    const user = await this.repository.findUserByEmail(email);
    if (!user) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid email or password.');
    }

    if (!['staff', 'manager', 'admin'].includes(user.role)) {
      throw new AppError(ErrorCode.FORBIDDEN, 'This account does not have staff access.');
    }

    if (!user.password_hash) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid email or password.');
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid email or password.');
    }

    const storeId = await this.repository.getStaffStoreId(user.id);
    const profile = this.repository.toUserProfile(user);
    if (storeId) {
      profile.storeId = storeId;
    }

    return this.generateAuthToken(profile);
  }

  async verifyPin(userId: string, pin: string): Promise<AuthToken> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw new AppError(ErrorCode.USER_NOT_FOUND, 'User not found.');
    }

    if (!user.pin_hash) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'PIN not configured for this account.');
    }

    const valid = await bcrypt.compare(pin, user.pin_hash);
    if (!valid) {
      throw new AppError(ErrorCode.INVALID_CREDENTIALS, 'Invalid PIN.');
    }

    const storeId = await this.repository.getStaffStoreId(user.id);
    const profile = this.repository.toUserProfile(user);
    if (storeId) {
      profile.storeId = storeId;
    }

    return this.generateAuthToken(profile);
  }

  // --- Profile management ---

  async updateProfile(userId: string, data: ProfileUpdate): Promise<UserProfile> {
    const updated = await this.repository.updateUser(userId, {
      name: data.name,
      language: data.language,
      avatarUrl: data.avatarUrl,
    });

    if (!updated) {
      throw new AppError(ErrorCode.USER_NOT_FOUND, 'User not found.');
    }

    return this.repository.toUserProfile(updated);
  }

  // --- Admin operations ---

  async createUser(data: CreateUserRequest): Promise<UserProfile> {
    const existing = await this.repository.findUserByEmail(data.email);
    if (existing) {
      throw new AppError(ErrorCode.USER_ALREADY_EXISTS, 'A user with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, this.config.bcrypt.saltRounds);
    const user = await this.repository.createUser({
      email: data.email,
      passwordHash,
      name: data.name,
      role: data.role,
      language: 'en',
    });

    if (data.storeId && ['staff', 'manager'].includes(data.role)) {
      await this.repository.assignStaffToStore(user.id, data.storeId);
    }

    return this.repository.toUserProfile(user);
  }

  async assignRole(userId: string, role: Role, storeId?: string): Promise<void> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw new AppError(ErrorCode.USER_NOT_FOUND, 'User not found.');
    }

    await this.repository.assignRole(userId, role);

    if (storeId && ['staff', 'manager'].includes(role)) {
      await this.repository.assignStaffToStore(userId, storeId);
    }
  }

  // --- Address management ---

  async getAddresses(userId: string): Promise<Address[]> {
    return this.repository.getUserAddresses(userId);
  }

  async addAddress(userId: string, address: Address): Promise<Address> {
    return this.repository.addUserAddress(userId, address);
  }

  // --- Private helpers ---

  private async generateAuthToken(profile: UserProfile, deviceInfo?: string): Promise<AuthToken> {
    const accessToken = jwt.sign(
      {
        id: profile.id,
        email: profile.email,
        phone: profile.phone,
        name: profile.name,
        role: profile.role,
        language: profile.language,
        storeId: profile.storeId,
      },
      this.config.jwt.secret,
      {
        issuer: this.config.jwt.issuer,
        expiresIn: this.config.jwt.accessTokenExpiry,
        subject: profile.id,
      }
    );

    const refreshToken = crypto.randomUUID();
    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + this.parseExpiry(this.config.jwt.refreshTokenExpiry));

    await this.repository.storeRefreshToken({
      userId: profile.id,
      tokenHash,
      deviceInfo,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseExpiry(this.config.jwt.accessTokenExpiry) / 1000,
      user: profile,
    };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private generateVerificationCode(): string {
    const digits = this.config.verification.codeLength;
    const max = Math.pow(10, digits);
    const min = Math.pow(10, digits - 1);
    return String(Math.floor(Math.random() * (max - min)) + min);
  }

  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 900000; // default 15 minutes

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 3600 * 1000;
      case 'd': return value * 86400 * 1000;
      default: return 900000;
    }
  }

  private decodeOAuthToken(token: string): { sub: string; email?: string; name?: string } {
    // In production, this would verify the token with the OAuth provider.
    // For development, we decode the JWT payload without verification.
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
        return {
          sub: payload.sub || payload.id || crypto.randomUUID(),
          email: payload.email,
          name: payload.name,
        };
      }
    } catch {
      // Fall through
    }

    // If not a valid JWT structure, treat the token as a provider user ID
    return { sub: token };
  }
}

// In-memory store for phone verification sessions (use Redis in production)
const pendingVerifications = new Map<
  string,
  { phone: string; name: string; language: Language; code: string; expiresAt: number }
>();

// Export for testing
export { pendingVerifications };
