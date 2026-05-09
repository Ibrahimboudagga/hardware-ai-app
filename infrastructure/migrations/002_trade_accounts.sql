-- Migration 002: Trade Accounts
-- Creates trade_accounts, expense_logs tables

CREATE TABLE trade_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    tax_id VARCHAR(100),
    trade_license VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES users(id),
    rejection_reason TEXT,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE expense_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trade_account_id UUID REFERENCES trade_accounts(id) ON DELETE CASCADE,
    receipt_image_url TEXT NOT NULL,
    store_name VARCHAR(255),
    date DATE,
    items JSONB,
    total DECIMAL(10, 2),
    tax DECIMAL(10, 2),
    parsed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_trade_accounts_user ON trade_accounts(user_id);
CREATE INDEX idx_trade_accounts_status ON trade_accounts(status);
CREATE INDEX idx_expense_logs_trade_account ON expense_logs(trade_account_id);
