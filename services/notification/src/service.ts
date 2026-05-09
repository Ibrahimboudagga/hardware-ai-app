/**
 * Notification Service business logic.
 * Manages push notifications and user preferences.
 */

import type { NotificationPreferences, NotificationType } from '@hardware-store/shared-types';

export class NotificationService {
  private preferences: Map<string, NotificationPreferences> = new Map();
  private sentNotifications: Array<{ userId: string; type: NotificationType; timestamp: Date }> = [];

  getPreferences(userId: string): NotificationPreferences {
    return this.preferences.get(userId) || {
      orderUpdates: true,
      deals: true,
      restockAlerts: true,
      supportMessages: true,
    };
  }

  updatePreferences(userId: string, prefs: Partial<NotificationPreferences>): NotificationPreferences {
    const current = this.getPreferences(userId);
    const updated = { ...current, ...prefs };
    this.preferences.set(userId, updated);
    return updated;
  }

  /**
   * Send a notification, respecting user preferences.
   * Returns true if sent, false if blocked by preferences.
   */
  sendNotification(userId: string, type: NotificationType): boolean {
    const prefs = this.getPreferences(userId);

    // Check if this notification type is enabled
    switch (type) {
      case 'order_update':
        if (!prefs.orderUpdates) return false;
        break;
      case 'deal':
        if (!prefs.deals) return false;
        break;
      case 'restock':
        if (!prefs.restockAlerts) return false;
        break;
      case 'support_reply':
        if (!prefs.supportMessages) return false;
        break;
    }

    this.sentNotifications.push({ userId, type, timestamp: new Date() });
    return true;
  }

  getSentNotifications(userId: string): Array<{ type: NotificationType; timestamp: Date }> {
    return this.sentNotifications
      .filter((n) => n.userId === userId)
      .map(({ type, timestamp }) => ({ type, timestamp }));
  }

  /** Seed preferences for testing */
  seedPreferences(userId: string, prefs: NotificationPreferences): void {
    this.preferences.set(userId, prefs);
  }
}
