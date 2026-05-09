/**
 * Auth Service types
 */

export type Role = 'customer' | 'trade' | 'staff' | 'manager' | 'admin';

export type Language = 'en' | 'ar' | 'fr';

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  role: Role;
  language: Language;
  storeId?: string;
  avatarUrl?: string;
  tradeAccount?: TradeAccountInfo;
}

export interface TradeAccountInfo {
  id: string;
  companyName: string;
  taxId?: string;
  tradeLicense?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface EmailRegistration {
  email: string;
  password: string;
  name: string;
  language?: Language;
}

export interface PhoneRegistration {
  phone: string;
  name: string;
  language?: Language;
}

export interface VerificationPending {
  sessionId: string;
  expiresIn: number;
}

export interface StaffCredentials {
  email: string;
  password: string;
}

export interface ProfileUpdate {
  name?: string;
  language?: Language;
  avatarUrl?: string;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  role: Role;
  storeId?: string;
  password: string;
}

export interface Address {
  id?: string;
  label?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
}
