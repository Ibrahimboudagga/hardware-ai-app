/**
 * Property Test: Profile Update Round-Trip
 * Validates: Requirements 1.7
 *
 * Property 3: When a customer updates profile information (name, language preference),
 * the Auth_Service SHALL persist the changes and confirm the update. Reading the profile
 * after an update must return the updated values.
 *
 * This test uses a mock repository to verify the round-trip property without a database.
 */

import * as fc from 'fast-check';
import type { Language, UserProfile, ProfileUpdate } from '@hardware-store/shared-types';
import { AuthService } from '../service.js';
import { AuthRepository, type UserRow } from '../repository.js';
import type { AuthConfig } from '../config.js';

// Mock config
const testConfig: AuthConfig = {
  port: 3001,
  database: { host: 'localhost', port: 5432, database: 'test', user: 'test', password: 'test' },
  jwt: { secret: 'test-secret', issuer: 'hardware-store', accessTokenExpiry: '15m', refreshTokenExpiry: '7d' },
  bcrypt: { saltRounds: 4 }, // Low rounds for fast tests
  verification: { codeLength: 6, codeExpirySeconds: 300 },
};

// In-memory user store for testing
class MockAuthRepository extends AuthRepository {
  private users: Map<string, UserRow> = new Map();

  constructor() {
    super(null as any); // No real pool needed
  }

  async findUserById(id: string): Promise<UserRow | null> {
    return this.users.get(id) || null;
  }

  async createUser(data: {
    email?: string;
    phone?: string;
    passwordHash?: string;
    name: string;
    role: any;
    language: Language;
  }): Promise<UserRow> {
    const id = crypto.randomUUID();
    const user: UserRow = {
      id,
      email: data.email || null,
      phone: data.phone || null,
      password_hash: data.passwordHash || null,
      name: data.name,
      role: data.role,
      language: data.language,
      avatar_url: null,
      is_active: true,
      pin_hash: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(
    id: string,
    data: { name?: string; language?: Language; avatarUrl?: string }
  ): Promise<UserRow | null> {
    const user = this.users.get(id);
    if (!user) return null;

    if (data.name !== undefined) user.name = data.name;
    if (data.language !== undefined) user.language = data.language;
    if (data.avatarUrl !== undefined) user.avatar_url = data.avatarUrl;
    user.updated_at = new Date();

    this.users.set(id, user);
    return user;
  }

  async findUserByEmail(email: string): Promise<UserRow | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async storeRefreshToken(): Promise<any> {
    return { id: 'mock', user_id: '', token_hash: '', device_info: null, expires_at: new Date(), created_at: new Date() };
  }

  /** Seed a user for testing */
  seedUser(id: string, name: string, language: Language): void {
    const user: UserRow = {
      id,
      email: `${id}@test.com`,
      phone: null,
      password_hash: null,
      name,
      role: 'customer',
      language,
      avatar_url: null,
      is_active: true,
      pin_hash: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.users.set(id, user);
  }
}

const languageArb = fc.constantFrom<Language>('en', 'ar', 'fr');
const nameArb = fc.string({ minLength: 1, maxLength: 100 }).filter((s) => s.trim().length > 0);

describe('Property 3: Profile Update Round-Trip', () => {
  it('should persist name updates and return the updated value', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        nameArb,
        nameArb,
        languageArb,
        async (userId, originalName, newName, language) => {
          const repo = new MockAuthRepository();
          const service = new AuthService(repo, testConfig);

          // Seed user with original name
          repo.seedUser(userId, originalName, language);

          // Update profile with new name
          const updated = await service.updateProfile(userId, { name: newName });

          // Round-trip: the returned profile should have the new name
          expect(updated.name).toBe(newName);
          // Language should remain unchanged
          expect(updated.language).toBe(language);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should persist language updates and return the updated value', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        nameArb,
        languageArb,
        languageArb,
        async (userId, name, originalLang, newLang) => {
          const repo = new MockAuthRepository();
          const service = new AuthService(repo, testConfig);

          repo.seedUser(userId, name, originalLang);

          const updated = await service.updateProfile(userId, { language: newLang });

          // Round-trip: language should be updated
          expect(updated.language).toBe(newLang);
          // Name should remain unchanged
          expect(updated.name).toBe(name);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should persist combined name and language updates atomically', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        nameArb,
        nameArb,
        languageArb,
        languageArb,
        async (userId, originalName, newName, originalLang, newLang) => {
          const repo = new MockAuthRepository();
          const service = new AuthService(repo, testConfig);

          repo.seedUser(userId, originalName, originalLang);

          const updated = await service.updateProfile(userId, {
            name: newName,
            language: newLang,
          });

          // Both fields should be updated
          expect(updated.name).toBe(newName);
          expect(updated.language).toBe(newLang);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not modify other profile fields when updating name or language', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        nameArb,
        nameArb,
        languageArb,
        async (userId, originalName, newName, language) => {
          const repo = new MockAuthRepository();
          const service = new AuthService(repo, testConfig);

          repo.seedUser(userId, originalName, language);

          const updated = await service.updateProfile(userId, { name: newName });

          // ID and role should never change via profile update
          expect(updated.id).toBe(userId);
          expect(updated.role).toBe('customer');
          expect(updated.email).toBe(`${userId}@test.com`);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should return an error for non-existent user IDs', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        nameArb,
        async (nonExistentId, newName) => {
          const repo = new MockAuthRepository();
          const service = new AuthService(repo, testConfig);

          // Don't seed any user - the ID doesn't exist
          await expect(
            service.updateProfile(nonExistentId, { name: newName })
          ).rejects.toMatchObject({
            code: 'USER_NOT_FOUND',
          });
        }
      ),
      { numRuns: 20 }
    );
  });
});
