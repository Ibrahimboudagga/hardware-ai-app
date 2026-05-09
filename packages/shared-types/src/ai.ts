/**
 * AI Service types
 */

import type { CartItem } from './order.js';

export interface VisualIdentificationResult {
  identified: boolean;
  confidence: number;
  product?: {
    name: string;
    category: string;
    compatibleSkus: string[];
    aisleLocation: string;
  };
  suggestions?: string[];
}

export interface ChatContext {
  userId: string;
  language: 'en' | 'ar' | 'fr';
  storeId?: string;
  conversationHistory: ChatMessage[];
  cartContents?: CartItem[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export type ChatResponseType = 'text' | 'materials_list' | 'repair_guide' | 'clarification';

export interface ChatResponse {
  message: string;
  type: ChatResponseType;
  materialsList?: MaterialsList;
  repairGuide?: RepairGuide;
}

export interface MaterialsList {
  items: MaterialsListItem[];
  totalEstimate: number;
  projectGuide: string[];
}

export interface MaterialsListItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export type RepairDifficulty = 'easy' | 'medium' | 'hard';

export interface RepairGuide {
  title: string;
  difficulty: RepairDifficulty;
  estimatedTime: string;
  steps: RepairStep[];
  requiredProducts: RepairProduct[];
}

export interface RepairStep {
  stepNumber: number;
  instruction: string;
  imageUrl?: string;
  products?: string[];
}

export interface RepairProduct {
  productId: string;
  name: string;
  quantity: number;
}

export interface ReceiptData {
  storeName: string;
  date: string;
  items: ReceiptItem[];
  total: number;
  tax: number;
}

export interface ReceiptItem {
  description: string;
  quantity: number;
  price: number;
}

export interface ReorderPrediction {
  productId: string;
  productName: string;
  suggestedQuantity: number;
  suggestedDate: Date;
  confidence: number;
}

export interface PromotionSuggestion {
  productId: string;
  productName: string;
  reason: string;
  suggestedDiscount: number;
  suggestedType: 'percentage' | 'fixed' | 'bundle';
}

export interface AISessionLog {
  id: string;
  sessionId: string;
  userId: string;
  messageCount: number;
  startedAt: Date;
  endedAt?: Date;
  type: 'chat' | 'vision';
}

export interface AIFeedback {
  id: string;
  sessionId: string;
  adminId: string;
  type: 'incorrect' | 'inappropriate' | 'helpful';
  notes?: string;
  createdAt: Date;
}
