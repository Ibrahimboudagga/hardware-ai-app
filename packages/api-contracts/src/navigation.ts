/**
 * Navigation Service API contracts
 */

import type {
  NavigationRoute,
  StoreMap,
  StoreMapUpload,
} from '@hardware-store/shared-types';

// Route paths
export const NAVIGATION_ROUTES = {
  GET_STORE_MAP: '/navigation/stores/:storeId/map',
  UPLOAD_STORE_MAP: '/navigation/stores/:storeId/map',
  UPDATE_STORE_MAP: '/navigation/stores/:storeId/map',
  GET_ROUTE: '/navigation/stores/:storeId/route',
} as const;

// Request types
export interface GetStoreMapRequest {
  params: {
    storeId: string;
  };
}

export interface UploadStoreMapRequest {
  params: {
    storeId: string;
  };
  body: StoreMapUpload;
}

export interface UpdateStoreMapRequest {
  params: {
    storeId: string;
  };
  body: Partial<StoreMapUpload>;
}

export interface GetRouteRequest {
  params: {
    storeId: string;
  };
  query: {
    fromX: number;
    fromY: number;
    toAisle: string;
  };
}

// Response types
export interface GetStoreMapResponse {
  data: StoreMap;
}

export interface UploadStoreMapResponse {
  data: StoreMap;
}

export interface UpdateStoreMapResponse {
  data: StoreMap;
}

export interface GetRouteResponse {
  data: NavigationRoute;
}
