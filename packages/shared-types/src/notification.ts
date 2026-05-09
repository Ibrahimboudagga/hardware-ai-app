/**
 * Notification Service types
 */

import type { MultilingualText } from './product.js';

export type NotificationType = 'order_update' | 'deal' | 'restock' | 'support_reply' | 'trade_approval';

export type DevicePlatform = 'ios' | 'android';

export interface PushNotification {
  type: NotificationType;
  title: MultilingualText;
  body: MultilingualText;
  data?: Record<string, string>;
}

export interface NotificationPreferences {
  orderUpdates: boolean;
  deals: boolean;
  restockAlerts: boolean;
  supportMessages: boolean;
}

export interface DeviceToken {
  userId: string;
  token: string;
  platform: DevicePlatform;
  registeredAt: Date;
}
