/**
 * Auth Service database repository.
 * Handles all database operations for users, tokens, and related entities.
 */

import type { Pool, QueryResult } from 'pg';
import type { Role, Language, UserProfile, Address } from '@hardware-store/shared-types';

export interface UserRow {
  id: string;
  email: string | null;
  phone: string | null;
  password_hash: string | null;
  name: string;
  role: Role;
  language: Language;
  avatar_url: string | null;
  is_active: boolean;
  pin_hash: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface RefreshTokenRow {
  id: string;
  user_id: string;
  token_hash: string;
  device_info: string | null;
  expires_at: Date;
  created_at: Date;
}

export interface OAuthAccountRow {
  id: string;
  user_id: string;
  provider: 'google' | 'apple';
  provider_user_id: string;
}

export interface TradeAccountRow {
  id: string;
  user_id: string;
  company_name: string;
  tax_id: string | null;
  trade_license: string | null;
  status: 'pending' | 'approved' | 'rejected';
}

export class AuthRepository {
  constructor(private pool: Pool) {}

  // --- User operations ---

  async findUserByEmail(email: string): Promise<UserRow | null> {
    const result: QueryResult<UserRow> = await this.pool.query(
      'SELECT * FROM users WHERE email = $1 AND is_active = true',
      [email]
    );
    return result.rows[0] || null;
  }

  async findUserByPhone(phone: string): Promise<UserRow | null> {
    const result: QueryResult<UserRow> = await this.pool.query(
      'SELECT * FROM users WHERE phone = $1 AND is_active = true',
      [phone]
    );
    return result.rows[0] || null;
  }

  async findUserById(id: string): Promise<UserRow | null> {
    const result: QueryResult<UserRow> = await this.pool.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  async createUser(data: {
    email?: string;
    phone?: string;
    passwordHash?: string;
    name: string;
    role: Role;
    language: Language;
  }): Promise<UserRow> {
    const result: QueryResult<UserRow> = await this.pool.query(
      `INSERT INTO users (email, phone, password_hash, name, role, language)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [data.email || null, data.phone || null, data.passwordHash || null, data.name, data.role, data.language]
    );
    return result.rows[0];
  }

  async updateUser(
    id: string,
    data: { name?: string; language?: Language; avatarUrl?: string }
  ): Promise<UserRow | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.language !== undefined) {
      fields.push(`language = $${paramIndex++}`);
      values.push(data.language);
    }
    if (data.avatarUrl !== undefined) {
      fields.push(`avatar_url = $${paramIndex++}`);
      values.push(data.avatarUrl);
    }

    if (fields.length === 0) return this.findUserById(id);

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result: QueryResult<UserRow> = await this.pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }

  async updateUserPin(id: string, pinHash: string): Promise<void> {
    await this.pool.query(
      'UPDATE users SET pin_hash = $1, updated_at = NOW() WHERE id = $2',
      [pinHash, id]
    );
  }

  async assignRole(userId: string, role: Role): Promise<void> {
    await this.pool.query(
      'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2',
      [role, userId]
    );
  }

  // --- OAuth operations ---

  async findOAuthAccount(provider: string, providerUserId: string): Promise<OAuthAccountRow | null> {
    const result: QueryResult<OAuthAccountRow> = await this.pool.query(
      'SELECT * FROM oauth_accounts WHERE provider = $1 AND provider_user_id = $2',
      [provider, providerUserId]
    );
    return result.rows[0] || null;
  }

  async createOAuthAccount(data: {
    userId: string;
    provider: 'google' | 'apple';
    providerUserId: string;
  }): Promise<OAuthAccountRow> {
    const result: QueryResult<OAuthAccountRow> = await this.pool.query(
      `INSERT INTO oauth_accounts (user_id, provider, provider_user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [data.userId, data.provider, data.providerUserId]
    );
    return result.rows[0];
  }

  // --- Refresh token operations ---

  async storeRefreshToken(data: {
    userId: string;
    tokenHash: string;
    deviceInfo?: string;
    expiresAt: Date;
  }): Promise<RefreshTokenRow> {
    const result: QueryResult<RefreshTokenRow> = await this.pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, device_info, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [data.userId, data.tokenHash, data.deviceInfo || null, data.expiresAt]
    );
    return result.rows[0];
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRow | null> {
    const result: QueryResult<RefreshTokenRow> = await this.pool.query(
      'SELECT * FROM refresh_tokens WHERE token_hash = $1 AND expires_at > NOW()',
      [tokenHash]
    );
    return result.rows[0] || null;
  }

  async revokeRefreshToken(tokenHash: string): Promise<void> {
    await this.pool.query(
      'DELETE FROM refresh_tokens WHERE token_hash = $1',
      [tokenHash]
    );
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.pool.query(
      'DELETE FROM refresh_tokens WHERE user_id = $1',
      [userId]
    );
  }

  // --- Trade account operations ---

  async findTradeAccount(userId: string): Promise<TradeAccountRow | null> {
    const result: QueryResult<TradeAccountRow> = await this.pool.query(
      'SELECT * FROM trade_accounts WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] || null;
  }

  // --- Address operations ---

  async getUserAddresses(userId: string): Promise<Address[]> {
    const result = await this.pool.query(
      `SELECT id, label, address_line1, address_line2, city, state, postal_code, country,
              latitude, longitude, is_default
       FROM user_addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
      [userId]
    );
    return result.rows.map((row) => ({
      id: row.id,
      label: row.label,
      addressLine1: row.address_line1,
      addressLine2: row.address_line2,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      country: row.country,
      latitude: row.latitude ? parseFloat(row.latitude) : undefined,
      longitude: row.longitude ? parseFloat(row.longitude) : undefined,
      isDefault: row.is_default,
    }));
  }

  async addUserAddress(userId: string, address: Address): Promise<Address> {
    // If this is set as default, unset other defaults
    if (address.isDefault) {
      await this.pool.query(
        'UPDATE user_addresses SET is_default = false WHERE user_id = $1',
        [userId]
      );
    }

    const result = await this.pool.query(
      `INSERT INTO user_addresses (user_id, label, address_line1, address_line2, city, state, postal_code, country, latitude, longitude, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        userId,
        address.label || null,
        address.addressLine1,
        address.addressLine2 || null,
        address.city,
        address.state || null,
        address.postalCode || null,
        address.country,
        address.latitude || null,
        address.longitude || null,
        address.isDefault || false,
      ]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      label: row.label,
      addressLine1: row.address_line1,
      addressLine2: row.address_line2,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      country: row.country,
      latitude: row.latitude ? parseFloat(row.latitude) : undefined,
      longitude: row.longitude ? parseFloat(row.longitude) : undefined,
      isDefault: row.is_default,
    };
  }

  // --- Staff assignment operations ---

  async assignStaffToStore(userId: string, storeId: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO staff_assignments (user_id, store_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, store_id) DO NOTHING`,
      [userId, storeId]
    );
  }

  async getStaffStoreId(userId: string): Promise<string | null> {
    const result = await this.pool.query(
      'SELECT store_id FROM staff_assignments WHERE user_id = $1 LIMIT 1',
      [userId]
    );
    return result.rows[0]?.store_id || null;
  }

  /** Map a database user row to a UserProfile */
  toUserProfile(row: UserRow, tradeAccount?: TradeAccountRow | null): UserProfile {
    return {
      id: row.id,
      email: row.email || undefined,
      phone: row.phone || undefined,
      name: row.name,
      role: row.role,
      language: row.language,
      avatarUrl: row.avatar_url || undefined,
      tradeAccount: tradeAccount
        ? {
            id: tradeAccount.id,
            companyName: tradeAccount.company_name,
            taxId: tradeAccount.tax_id || undefined,
            tradeLicense: tradeAccount.trade_license || undefined,
            status: tradeAccount.status,
          }
        : undefined,
    };
  }
}
