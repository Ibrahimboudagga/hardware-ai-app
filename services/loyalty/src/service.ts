/**
 * Loyalty Service business logic.
 * Manages points, tiers, deals, and wishlist.
 */

import type { LoyaltyTier, LoyaltyBalance } from '@hardware-store/shared-types';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';

const TIER_THRESHOLDS: Record<LoyaltyTier, number> = {
  bronze: 0,
  silver: 1000,
  gold: 5000,
  platinum: 15000,
};

const POINTS_PER_DOLLAR = 10;

export class LoyaltyService {
  private balances: Map<string, LoyaltyBalance> = new Map();
  private adjustmentLog: Array<{ userId: string; points: number; reason: string; adminId?: string; timestamp: Date }> = [];

  getBalance(userId: string): LoyaltyBalance {
    return this.balances.get(userId) || {
      userId,
      points: 0,
      tier: 'bronze',
      lifetimePoints: 0,
      pointsToNextTier: TIER_THRESHOLDS.silver,
    };
  }

  /**
   * Award points proportional to purchase amount.
   * Invariant: points awarded = floor(amount * POINTS_PER_DOLLAR)
   */
  awardPoints(userId: string, amount: number): LoyaltyBalance {
    if (amount <= 0) return this.getBalance(userId);

    const pointsToAward = Math.floor(amount * POINTS_PER_DOLLAR);
    const balance = this.getBalance(userId);

    balance.points += pointsToAward;
    balance.lifetimePoints += pointsToAward;
    balance.tier = this.calculateTier(balance.lifetimePoints);
    balance.pointsToNextTier = this.calculatePointsToNextTier(balance.lifetimePoints, balance.tier);

    this.balances.set(userId, balance);
    return balance;
  }

  /**
   * Redeem points during checkout.
   */
  redeemPoints(userId: string, points: number): LoyaltyBalance {
    const balance = this.getBalance(userId);
    if (points > balance.points) {
      throw new AppError(ErrorCode.INSUFFICIENT_POINTS, 'Not enough loyalty points.');
    }

    balance.points -= points;
    this.balances.set(userId, balance);
    return balance;
  }

  /**
   * Admin adjustment with reason logging.
   * Invariant: balance after = balance before + adjustment
   */
  adjustPoints(userId: string, points: number, reason: string, adminId: string): LoyaltyBalance {
    const balance = this.getBalance(userId);
    const newPoints = balance.points + points;
    if (newPoints < 0) {
      throw new AppError(ErrorCode.VALIDATION_ERROR, 'Adjustment would result in negative balance.');
    }

    balance.points = newPoints;
    if (points > 0) {
      balance.lifetimePoints += points;
      balance.tier = this.calculateTier(balance.lifetimePoints);
      balance.pointsToNextTier = this.calculatePointsToNextTier(balance.lifetimePoints, balance.tier);
    }

    this.balances.set(userId, balance);
    this.adjustmentLog.push({ userId, points, reason, adminId, timestamp: new Date() });
    return balance;
  }

  calculateTier(lifetimePoints: number): LoyaltyTier {
    if (lifetimePoints >= TIER_THRESHOLDS.platinum) return 'platinum';
    if (lifetimePoints >= TIER_THRESHOLDS.gold) return 'gold';
    if (lifetimePoints >= TIER_THRESHOLDS.silver) return 'silver';
    return 'bronze';
  }

  calculatePointsToNextTier(lifetimePoints: number, currentTier: LoyaltyTier): number {
    switch (currentTier) {
      case 'bronze': return TIER_THRESHOLDS.silver - lifetimePoints;
      case 'silver': return TIER_THRESHOLDS.gold - lifetimePoints;
      case 'gold': return TIER_THRESHOLDS.platinum - lifetimePoints;
      case 'platinum': return 0;
    }
  }

  /** Seed balance for testing */
  seedBalance(balance: LoyaltyBalance): void {
    this.balances.set(balance.userId, balance);
  }
}

export { POINTS_PER_DOLLAR, TIER_THRESHOLDS };
