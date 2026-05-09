/**
 * Loyalty Service API contracts
 */

import type {
  Deal,
  LoyaltyBalance,
  PricePoint,
  WishlistItem,
} from '@hardware-store/shared-types';

// Route paths
export const LOYALTY_ROUTES = {
  GET_BALANCE: '/loyalty/balance',
  AWARD_POINTS: '/loyalty/points/award',
  REDEEM_POINTS: '/loyalty/points/redeem',
  ADJUST_POINTS: '/loyalty/points/adjust',
  GET_DEALS: '/loyalty/deals',
  GENERATE_DEALS: '/loyalty/deals/generate',
  ADD_TO_WISHLIST: '/loyalty/wishlist',
  REMOVE_FROM_WISHLIST: '/loyalty/wishlist/:productId',
  GET_WISHLIST: '/loyalty/wishlist',
  PRICE_HISTORY: '/loyalty/price-history/:productId',
} as const;

// Request types
export interface GetBalanceRequest {
  params?: {
    userId?: string;
  };
}

export interface AwardPointsRequest {
  body: {
    userId: string;
    orderId: string;
    amount: number;
  };
}

export interface RedeemPointsRequest {
  body: {
    points: number;
  };
}

export interface AdjustPointsRequest {
  body: {
    userId: string;
    points: number;
    reason: string;
  };
}

export interface GetDealsRequest {
  query?: {
    userId?: string;
  };
}

export interface GenerateDealsRequest {
  body: {
    userId: string;
  };
}

export interface AddToWishlistRequest {
  body: {
    productId: string;
    notifyOnRestock?: boolean;
  };
}

export interface RemoveFromWishlistRequest {
  params: {
    productId: string;
  };
}

export interface PriceHistoryRequest {
  params: {
    productId: string;
  };
  query?: {
    days?: number;
  };
}

// Response types
export interface GetBalanceResponse {
  data: LoyaltyBalance;
}

export interface AwardPointsResponse {
  data: LoyaltyBalance;
}

export interface RedeemPointsResponse {
  data: LoyaltyBalance;
}

export interface AdjustPointsResponse {
  data: LoyaltyBalance;
}

export interface GetDealsResponse {
  data: Deal[];
}

export interface GenerateDealsResponse {
  data: Deal[];
}

export interface AddToWishlistResponse {
  data: { success: boolean };
}

export interface RemoveFromWishlistResponse {
  data: { success: boolean };
}

export interface GetWishlistResponse {
  data: WishlistItem[];
}

export interface PriceHistoryResponse {
  data: PricePoint[];
}
