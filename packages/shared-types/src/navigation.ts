/**
 * Navigation Service types
 */

import type { MultilingualText } from './product.js';

export interface StoreMap {
  storeId: string;
  imageUrl: string;
  aisles: AisleInfo[];
  dimensions: { width: number; height: number };
  scale: number;
}

export interface AisleInfo {
  id: string;
  label: string;
  position: { x: number; y: number; width: number; height: number };
  categories: string[];
}

export interface Position {
  x: number;
  y: number;
}

export interface NavigationRoute {
  path: Position[];
  distance: number;
  estimatedTime: number;
  instructions: NavigationInstruction[];
}

export interface NavigationInstruction {
  text: MultilingualText;
  direction: 'straight' | 'left' | 'right' | 'arrive';
  distance: number;
}

export interface StoreMapUpload {
  imageUrl: string;
  aisles: AisleInfo[];
  dimensions: { width: number; height: number };
  scale: number;
}
