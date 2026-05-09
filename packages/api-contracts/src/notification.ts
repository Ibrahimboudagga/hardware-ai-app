/**
 * Notification Service API contracts
 */

import type {
  DevicePlatform,
  NotificationPreferences,
  PushNotification,
} from '@hardware-store/shared-types';

// Route paths
export const NOTIFICATION_ROUTES = {
  SEND_PUSH: '/notifications/push',
  SEND_BULK_PUSH: '/notifications/push/bulk',
  GET_PREFERENCES: '/notifications/preferences',
  UPDATE_PREFERENCES: '/notifications/preferences',
  REGISTER_DEVICE: '/notifications/devices',
  UNREGISTER_DEVICE: '/notifications/devices/:token',
} as const;

// Request types
export interface SendPushRequest {
  body: {
    userId: string;
    notification: PushNotification;
  };
}

export interface SendBulkPushRequest {
  body: {
    userIds: string[];
    notification: PushNotification;
  };
}

export interface GetPreferencesRequest {
  params?: {
    userId?: string;
  };
}

export interface UpdatePreferencesRequest {
  body: Partial<NotificationPreferences>;
}

export interface RegisterDeviceRequest {
  body: {
    token: string;
    platform: DevicePlatform;
  };
}

export interface UnregisterDeviceRequest {
  params: {
    token: string;
  };
}

// Response types
export interface SendPushResponse {
  data: { success: boolean };
}

export interface SendBulkPushResponse {
  data: { success: boolean; sent: number; failed: number };
}

export interface GetPreferencesResponse {
  data: NotificationPreferences;
}

export interface UpdatePreferencesResponse {
  data: NotificationPreferences;
}

export interface RegisterDeviceResponse {
  data: { success: boolean };
}

export interface UnregisterDeviceResponse {
  data: { success: boolean };
}
