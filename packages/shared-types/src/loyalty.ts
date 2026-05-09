/**
 * Loyalty Service types
 */

import type { MultilingualText } from './product.js';

export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface LoyaltyBalance {
  userId: string;
  points: number;
  tier: LoyaltyTier;
  lifetimePoints: number;
  pointsToNextTier: number;
}

export interface Deal {
  id: string;
  title: MultilingualText;
  description: MultilingualText;
  discountType: 'percentage' | 'fixed' | 'bundle';
  discountValue: number;
  productIds: string[];
  validFrom: Date;
  validTo: Date;
  personalized: boolean;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  productName: MultilingualText;
  price: number;
  imageUrl?: string;
  addedAt: Date;
  notifyOnRestock: boolean;
}

export interface PricePoint {
  date: Date;
  price: number;
}
