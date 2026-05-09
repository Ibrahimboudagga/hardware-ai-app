/**
 * AI Service API contracts
 */

import type {
  AIFeedback,
  AISessionLog,
  ChatContext,
  ChatResponse,
  MaterialsList,
  PaginatedResult,
  PromotionSuggestion,
  ReceiptData,
  ReorderPrediction,
  RepairGuide,
  VisualIdentificationResult,
} from '@hardware-store/shared-types';

// Route paths
export const AI_ROUTES = {
  VISION_IDENTIFY: '/ai/vision/identify',
  CHAT: '/ai/chat',
  CHAT_MATERIALS_LIST: '/ai/chat/materials-list',
  REPAIR_GUIDE: '/ai/repair-guide',
  RECEIPT_PARSE: '/ai/receipt/parse',
  REORDER_PREDICTIONS: '/ai/reorder-predictions/:accountId',
  PROMOTION_SUGGESTIONS: '/ai/promotion-suggestions/:storeId',
  ADMIN_LOGS: '/admin/ai/logs',
  ADMIN_FEEDBACK: '/admin/ai/feedback',
} as const;

// Request types
export interface VisionIdentifyRequest {
  body: {
    image: Buffer;
    storeId: string;
  };
}

export interface ChatRequest {
  body: {
    sessionId: string;
    message: string;
    context: ChatContext;
  };
}

export interface MaterialsListRequest {
  body: {
    sessionId: string;
  };
}

export interface RepairGuideRequest {
  body: {
    description: string;
    language: 'en' | 'ar' | 'fr';
  };
}

export interface ReceiptParseRequest {
  body: {
    image: Buffer;
  };
}

export interface ReorderPredictionsRequest {
  params: {
    accountId: string;
  };
}

export interface PromotionSuggestionsRequest {
  params: {
    storeId: string;
  };
}

export interface AILogsRequest {
  query: {
    page: number;
    pageSize: number;
    type?: 'chat' | 'vision';
  };
}

export interface AIFeedbackRequest {
  body: {
    sessionId: string;
    type: 'incorrect' | 'inappropriate' | 'helpful';
    notes?: string;
  };
}

// Response types
export interface VisionIdentifyResponse {
  data: VisualIdentificationResult;
}

export interface ChatApiResponse {
  data: ChatResponse;
}

export interface MaterialsListResponse {
  data: MaterialsList;
}

export interface RepairGuideResponse {
  data: RepairGuide;
}

export interface ReceiptParseResponse {
  data: ReceiptData;
}

export interface ReorderPredictionsResponse {
  data: ReorderPrediction[];
}

export interface PromotionSuggestionsResponse {
  data: PromotionSuggestion[];
}

export interface AILogsResponse {
  data: PaginatedResult<AISessionLog>;
}

export interface AIFeedbackResponse {
  data: AIFeedback;
}
