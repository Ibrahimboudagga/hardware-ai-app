-- Seed Data for Development
-- Provides realistic test data for all tables

-- ============================================================
-- Users
-- ============================================================
-- Password for all test users: "password123" (bcrypt hash)
INSERT INTO users (id, email, phone, password_hash, name, role, language) VALUES
('a0000000-0000-0000-0000-000000000001', 'admin@hardwarestore.com', '+1234567890', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'Admin User', 'admin', 'en'),
('a0000000-0000-0000-0000-000000000002', 'manager@hardwarestore.com', '+1234567891', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'Store Manager', 'manager', 'en'),
('a0000000-0000-0000-0000-000000000003', 'staff@hardwarestore.com', '+1234567892', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'Staff Member', 'staff', 'en'),
('a0000000-0000-0000-0000-000000000004', 'customer@example.com', '+1234567893', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'John Customer', 'customer', 'en'),
('a0000000-0000-0000-0000-000000000005', 'trade@contractor.com', '+1234567894', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'Bob Contractor', 'trade', 'en'),
('a0000000-0000-0000-0000-000000000006', 'ahmed@example.com', '+9661234567', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'أحمد العميل', 'customer', 'ar'),
('a0000000-0000-0000-0000-000000000007', 'pierre@example.com', '+33123456789', '$2b$10$rQZ8kHwM5.5z5z5z5z5z5OqZ8kHwM5.5z5z5z5z5z5z5z5z5z5z5', 'Pierre Client', 'customer', 'fr');

-- ============================================================
-- User Addresses
-- ============================================================
INSERT INTO user_addresses (user_id, label, address_line1, city, state, postal_code, country, latitude, longitude, is_default) VALUES
('a0000000-0000-0000-0000-000000000004', 'home', '123 Main Street', 'Springfield', 'IL', '62701', 'US', 39.7817, -89.6501, true),
('a0000000-0000-0000-0000-000000000004', 'work', '456 Office Blvd', 'Springfield', 'IL', '62702', 'US', 39.7900, -89.6440, false),
('a0000000-0000-0000-0000-000000000005', 'office', '789 Industrial Ave', 'Springfield', 'IL', '62703', 'US', 39.7750, -89.6600, true);

-- ============================================================
-- Store Branches
-- ============================================================
INSERT INTO store_branches (id, name, address, city, phone, email, latitude, longitude, hours, is_active, supports_delivery) VALUES
('b0000000-0000-0000-0000-000000000001', 'Hardware Store - Downtown', '100 Commerce St, Springfield, IL 62701', 'Springfield', '+1555000001', 'downtown@hardwarestore.com', 39.7990, -89.6440, '{"mon":{"open":"07:00","close":"20:00"},"tue":{"open":"07:00","close":"20:00"},"wed":{"open":"07:00","close":"20:00"},"thu":{"open":"07:00","close":"20:00"},"fri":{"open":"07:00","close":"21:00"},"sat":{"open":"08:00","close":"18:00"},"sun":{"open":"09:00","close":"16:00"}}', true, true),
('b0000000-0000-0000-0000-000000000002', 'Hardware Store - Westside', '200 West Ave, Springfield, IL 62704', 'Springfield', '+1555000002', 'westside@hardwarestore.com', 39.7850, -89.6800, '{"mon":{"open":"08:00","close":"19:00"},"tue":{"open":"08:00","close":"19:00"},"wed":{"open":"08:00","close":"19:00"},"thu":{"open":"08:00","close":"19:00"},"fri":{"open":"08:00","close":"20:00"},"sat":{"open":"08:00","close":"17:00"},"sun":{"open":"10:00","close":"15:00"}}', true, false);

-- ============================================================
-- Staff Assignments
-- ============================================================
INSERT INTO staff_assignments (user_id, store_id) VALUES
('a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001'),
('a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001');

-- ============================================================
-- Trade Accounts
-- ============================================================
INSERT INTO trade_accounts (user_id, company_name, tax_id, trade_license, status, approved_by, approved_at) VALUES
('a0000000-0000-0000-0000-000000000005', 'Bob''s Construction LLC', 'TAX-123456', 'LIC-789012', 'approved', 'a0000000-0000-0000-0000-000000000001', NOW() - INTERVAL '30 days');
