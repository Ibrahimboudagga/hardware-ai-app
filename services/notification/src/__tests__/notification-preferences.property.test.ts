/**
 * Property Tests: Notification Dispatch and Preferences
 * Property 27: Order Status Notification Dispatch (Requirements 27.1, 27.4)
 * Property 28: Notification Preference Enforcement (Requirements 27.4)
 */

import * as fc from 'fast-check';
import { NotificationService } from '../service';
import type { NotificationType, NotificationPreferences } from '@hardware-store/shared-types';

const notificationTypeArb = fc.constantFrom<NotificationType>('order_update', 'deal', 'restock', 'support_reply');

describe('Property 27: Order Status Notification Dispatch', () => {
  it('order update notifications should be sent when preference is enabled', () => {
    fc.assert(
      fc.property(fc.uuid(), (userId) => {
        const service = new NotificationService();
        service.seedPreferences(userId, {
          orderUpdates: true,
          deals: true,
          restockAlerts: true,
          supportMessages: true,
        });

        const sent = service.sendNotification(userId, 'order_update');
        expect(sent).toBe(true);
      }),
      { numRuns: 20 }
    );
  });
});

describe('Property 28: Notification Preference Enforcement', () => {
  it('disabled notification types should not be sent', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
        fc.record({
          orderUpdates: fc.boolean(),
          deals: fc.boolean(),
          restockAlerts: fc.boolean(),
          supportMessages: fc.boolean(),
        }),
        notificationTypeArb,
        (userId, prefs, type) => {
          const service = new NotificationService();
          service.seedPreferences(userId, prefs);

          const sent = service.sendNotification(userId, type);

          // Check if the type's preference is enabled
          let shouldSend: boolean;
          switch (type) {
            case 'order_update': shouldSend = prefs.orderUpdates; break;
            case 'deal': shouldSend = prefs.deals; break;
            case 'restock': shouldSend = prefs.restockAlerts; break;
            case 'support_reply': shouldSend = prefs.supportMessages; break;
            default: shouldSend = true;
          }

          expect(sent).toBe(shouldSend);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('all notifications should be sent when all preferences are enabled', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
        notificationTypeArb,
        (userId, type) => {
          const service = new NotificationService();
          service.seedPreferences(userId, {
            orderUpdates: true,
            deals: true,
            restockAlerts: true,
            supportMessages: true,
          });

          const sent = service.sendNotification(userId, type);
          expect(sent).toBe(true);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('no notifications should be sent when all preferences are disabled', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
        notificationTypeArb,
        (userId, type) => {
          const service = new NotificationService();
          service.seedPreferences(userId, {
            orderUpdates: false,
            deals: false,
            restockAlerts: false,
            supportMessages: false,
          });

          const sent = service.sendNotification(userId, type);
          expect(sent).toBe(false);
        }
      ),
      { numRuns: 20 }
    );
  });
});
