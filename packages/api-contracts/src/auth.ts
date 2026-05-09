/**
 * Auth Service API contracts
 */

import type {
  AuthToken,
  CreateUserRequest,
  EmailRegistration,
  PhoneRegistration,
  ProfileUpdate,
  Role,
  UserProfile,
  VerificationPending,
} from '@hardware-store/shared-types';

// Route paths
export const AUTH_ROUTES = {
  REGISTER_EMAIL: '/auth/register/email',
  REGISTER_PHONE: '/auth/register/phone',
  VERIFY_PHONE: '/auth/verify-phone',
  OAUTH_GOOGLE: '/auth/oauth/google',
  OAUTH_APPLE: '/auth/oauth/apple',
  REFRESH: '/auth/refresh',
  STAFF_LOGIN: '/auth/staff/login',
  STAFF_PIN: '/auth/staff/pin',
  PROFILE: '/auth/profile',
  ADMIN_USERS: '/admin/users',
  ADMIN_USER_ROLE: '/admin/users/:id/role',
} as const;

// Request types
export interface RegisterEmailRequest {
  body: EmailRegistration;
}

export interface RegisterPhoneRequest {
  body: PhoneRegistration;
}

export interface VerifyPhoneRequest {
  body: {
    code: string;
    sessionId: string;
  };
}

export interface OAuthGoogleRequest {
  body: {
    idToken: string;
  };
}

export interface OAuthAppleRequest {
  body: {
    identityToken: string;
  };
}

export interface RefreshTokenRequest {
  body: {
    refreshToken: string;
  };
}

export interface StaffLoginRequest {
  body: {
    email: string;
    password: string;
  };
}

export interface StaffPinRequest {
  body: {
    userId: string;
    pin: string;
  };
}

export interface UpdateProfileRequest {
  body: ProfileUpdate;
}

export interface CreateUserApiRequest {
  body: CreateUserRequest;
}

export interface AssignRoleRequest {
  params: {
    id: string;
  };
  body: {
    role: Role;
    storeId?: string;
  };
}

// Response types
export interface RegisterEmailResponse {
  data: AuthToken;
}

export interface RegisterPhoneResponse {
  data: VerificationPending;
}

export interface VerifyPhoneResponse {
  data: AuthToken;
}

export interface OAuthResponse {
  data: AuthToken;
}

export interface RefreshTokenResponse {
  data: AuthToken;
}

export interface StaffLoginResponse {
  data: AuthToken;
}

export interface StaffPinResponse {
  data: AuthToken;
}

export interface UpdateProfileResponse {
  data: UserProfile;
}

export interface CreateUserResponse {
  data: UserProfile;
}

export interface AssignRoleResponse {
  data: { success: boolean };
}
