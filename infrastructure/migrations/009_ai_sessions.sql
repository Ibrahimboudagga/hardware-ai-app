-- Migration 009: AI Sessions
-- Creates ai_sessions, ai_messages, ai_feedback, ai_vision_logs tables

CREATE TABLE ai_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('chat', 'vision', 'repair_guide')),
    language VARCHAR(5) DEFAULT 'en',
    store_id UUID REFERENCES store_branches(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ
);

CREATE TABLE ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai_sessions(id) ON DELETE CASCADE,
    role VARCHAR(10) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai_sessions(id),
    message_id UUID REFERENCES ai_messages(id),
    admin_id UUID REFERENCES users(id),
    feedback_type VARCHAR(20) CHECK (feedback_type IN ('incorrect', 'inappropriate', 'helpful')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_vision_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai_sessions(id),
    image_url TEXT NOT NULL,
    identified BOOLEAN NOT NULL,
    confidence DECIMAL(5, 4),
    matched_product_id UUID REFERENCES products(id),
    category VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_sessions_user ON ai_sessions(user_id);
CREATE INDEX idx_ai_sessions_type ON ai_sessions(type);
CREATE INDEX idx_ai_sessions_store ON ai_sessions(store_id);
CREATE INDEX idx_ai_messages_session ON ai_messages(session_id);
CREATE INDEX idx_ai_feedback_session ON ai_feedback(session_id);
CREATE INDEX idx_ai_vision_logs_session ON ai_vision_logs(session_id);
CREATE INDEX idx_ai_vision_logs_product ON ai_vision_logs(matched_product_id);
CREATE INDEX idx_ai_vision_logs_category ON ai_vision_logs(category);
