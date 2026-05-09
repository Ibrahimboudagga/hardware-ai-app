/**
 * Navigation Service business logic.
 * Manages store maps and route calculation.
 */

import type { StoreMap, NavigationRoute, NavigationInstruction, Position, AisleInfo } from '@hardware-store/shared-types';

export class NavigationService {
  private storeMaps: Map<string, StoreMap> = new Map();

  getStoreMap(storeId: string): StoreMap | null {
    return this.storeMaps.get(storeId) || null;
  }

  uploadStoreMap(storeId: string, mapData: { imageUrl: string; aisles: AisleInfo[]; width: number; height: number; scale: number }): StoreMap {
    const storeMap: StoreMap = {
      storeId,
      imageUrl: mapData.imageUrl,
      aisles: mapData.aisles,
      dimensions: { width: mapData.width, height: mapData.height },
      scale: mapData.scale,
    };
    this.storeMaps.set(storeId, storeMap);
    return storeMap;
  }

  /**
   * Calculate route from a position to a target aisle.
   * Returns a valid route with non-negative distance and time.
   *
   * Invariant: route distance >= 0, estimated time >= 0,
   * route starts at 'from' and ends at target aisle position.
   */
  calculateRoute(storeId: string, from: Position, toAisle: string): NavigationRoute {
    const storeMap = this.storeMaps.get(storeId);
    if (!storeMap) {
      return { path: [], distance: 0, estimatedTime: 0, instructions: [] };
    }

    const targetAisle = storeMap.aisles.find((a) => a.id === toAisle || a.label === toAisle);
    if (!targetAisle) {
      return { path: [from], distance: 0, estimatedTime: 0, instructions: [] };
    }

    const targetPos: Position = {
      x: targetAisle.position.x + targetAisle.position.width / 2,
      y: targetAisle.position.y + targetAisle.position.height / 2,
    };

    // Simple straight-line distance (in production, use A* pathfinding)
    const dx = targetPos.x - from.x;
    const dy = targetPos.y - from.y;
    const distancePx = Math.sqrt(dx * dx + dy * dy);
    const distanceMeters = distancePx * storeMap.scale;

    // Walking speed ~1.4 m/s
    const estimatedTime = Math.ceil(distanceMeters / 1.4);

    const instructions: NavigationInstruction[] = [];
    if (distanceMeters > 0) {
      const direction = this.getDirection(from, targetPos);
      instructions.push({
        text: { en: `Walk ${direction} to aisle ${targetAisle.label}`, ar: `امشِ ${direction} إلى الممر ${targetAisle.label}`, fr: `Marchez ${direction} vers l'allée ${targetAisle.label}` },
        direction: direction === 'straight' ? 'straight' : direction === 'left' ? 'left' : 'right',
        distance: distanceMeters,
      });
      instructions.push({
        text: { en: `You have arrived at ${targetAisle.label}`, ar: `لقد وصلت إلى ${targetAisle.label}`, fr: `Vous êtes arrivé à ${targetAisle.label}` },
        direction: 'arrive',
        distance: 0,
      });
    }

    return {
      path: [from, targetPos],
      distance: distanceMeters,
      estimatedTime,
      instructions,
    };
  }

  private getDirection(from: Position, to: Position): string {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (Math.abs(dx) < Math.abs(dy)) return 'straight';
    return dx > 0 ? 'right' : 'left';
  }

  /** Seed a store map for testing */
  seedStoreMap(storeMap: StoreMap): void {
    this.storeMaps.set(storeMap.storeId, storeMap);
  }
}
