-- Migration 011: Support
-- Creates support_sessions, support_messages tables

CREATE TABLE support_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    staff_id UUID REFERENCES users(id),
    store_id UUID REFERENCES store_branches(id),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'escalated', 'closed')),
    escalated_to UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    closed_at TIMESTAMPTZ
);

CREATE TABLE support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES support_sessions(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_support_sessions_customer ON support_sessions(customer_id);
CREATE INDEX idx_support_sessions_staff ON support_sessions(staff_id);
CREATE INDEX idx_support_sessions_store ON support_sessions(store_id);
CREATE INDEX idx_support_sessions_status ON support_sessions(status);
CREATE INDEX idx_support_messages_session ON support_messages(session_id);
CREATE INDEX idx_support_messages_sender ON support_messages(sender_id);
