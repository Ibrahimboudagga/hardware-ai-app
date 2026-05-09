-- Seed Data: Orders, Loyalty, Promotions, and Notifications

-- ============================================================
-- Carts
-- ============================================================
INSERT INTO carts (id, user_id) VALUES
('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004'),
('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000005');

INSERT INTO cart_items (cart_id, product_id, quantity) VALUES
('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 2),
('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000008', 1),
('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000007', 10),
('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000008', 5);

-- ============================================================
-- Orders
-- ============================================================
INSERT INTO orders (id, user_id, store_id, status, fulfillment, subtotal, discount, delivery_fee, total, payment_method, payment_status, loyalty_points_earned, created_at) VALUES
('f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'completed', 'click_collect', 174.98, 0, 0, 174.98, 'card', 'paid', 175, NOW() - INTERVAL '14 days'),
('f0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'ready', 'click_collect', 52.99, 5.00, 0, 47.99, 'card', 'paid', 48, NOW() - INTERVAL '2 days'),
('f0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'completed', 'delivery', 529.90, 0, 15.00, 544.90, 'card', 'paid', 545, NOW() - INTERVAL '7 days'),
('f0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000001', 'pending', 'delivery', 189.99, 0, 10.00, 199.99, 'cash_on_delivery', 'pending', 0, NOW() - INTERVAL '1 day');

INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES
('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'DeWalt 20V Cordless Drill', 1, 149.99, 149.99),
('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 'Stanley 16oz Claw Hammer', 1, 24.99, 24.99),
('f0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000007', '3/4" Plywood Sheet (4x8)', 1, 52.99, 52.99),
('f0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000007', '3/4" Plywood Sheet (4x8)', 10, 52.99, 529.90),
('f0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000010', 'Moen Kitchen Faucet (Chrome)', 1, 189.99, 189.99);

-- ============================================================
-- Promotions
-- ============================================================
INSERT INTO promotions (id, code, title_en, title_ar, title_fr, description_en, type, value, min_order_amount, max_discount, starts_at, ends_at, max_uses, is_active, created_by) VALUES
('g0000000-0000-0000-0000-000000000001', 'WELCOME10', 'Welcome 10% Off', 'خصم ترحيبي 10%', 'Bienvenue -10%', 'Get 10% off your first order', 'percentage', 10.00, 25.00, 50.00, NOW() - INTERVAL '30 days', NOW() + INTERVAL '60 days', 1000, true, 'a0000000-0000-0000-0000-000000000001'),
('g0000000-0000-0000-0000-000000000002', 'TOOLS20', 'Power Tools Flash Sale', 'تخفيضات أدوات كهربائية', 'Vente flash outils électriques', '$20 off power tools over $100', 'fixed', 20.00, 100.00, NULL, NOW() - INTERVAL '2 days', NOW() + INTERVAL '5 days', 500, true, 'a0000000-0000-0000-0000-000000000001'),
('g0000000-0000-0000-0000-000000000003', NULL, 'Bundle: Drill + Bits Set', 'حزمة: مثقاب + مجموعة لقم', 'Pack: Perceuse + Jeu de forets', 'Buy a drill and get 15% off drill bits', 'bundle', 15.00, NULL, NULL, NOW() - INTERVAL '7 days', NOW() + INTERVAL '30 days', NULL, true, 'a0000000-0000-0000-0000-000000000001');

-- ============================================================
-- Loyalty Accounts
-- ============================================================
INSERT INTO loyalty_accounts (user_id, points, lifetime_points, tier) VALUES
('a0000000-0000-0000-0000-000000000004', 223, 223, 'bronze'),
('a0000000-0000-0000-0000-000000000005', 545, 545, 'silver'),
('a0000000-0000-0000-0000-000000000006', 0, 0, 'bronze');

INSERT INTO loyalty_transactions (loyalty_account_id, points, type, order_id, reason) VALUES
((SELECT id FROM loyalty_accounts WHERE user_id = 'a0000000-0000-0000-0000-000000000004'), 175, 'earned', 'f0000000-0000-0000-0000-000000000001', 'Purchase reward'),
((SELECT id FROM loyalty_accounts WHERE user_id = 'a0000000-0000-0000-0000-000000000004'), 48, 'earned', 'f0000000-0000-0000-0000-000000000002', 'Purchase reward'),
((SELECT id FROM loyalty_accounts WHERE user_id = 'a0000000-0000-0000-0000-000000000005'), 545, 'earned', 'f0000000-0000-0000-0000-000000000003', 'Purchase reward');

-- ============================================================
-- Wishlists
-- ============================================================
INSERT INTO wishlists (user_id, product_id, notify_on_restock) VALUES
('a0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000002', true),
('a0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000010', false),
('a0000000-0000-0000-0000-000000000006', 'd0000000-0000-0000-0000-000000000001', true);

-- ============================================================
-- Price History
-- ============================================================
INSERT INTO price_history (product_id, price, recorded_at) VALUES
('d0000000-0000-0000-0000-000000000001', 159.99, NOW() - INTERVAL '90 days'),
('d0000000-0000-0000-0000-000000000001', 154.99, NOW() - INTERVAL '60 days'),
('d0000000-0000-0000-0000-000000000001', 149.99, NOW() - INTERVAL '30 days'),
('d0000000-0000-0000-0000-000000000006', 42.99, NOW() - INTERVAL '60 days'),
('d0000000-0000-0000-0000-000000000006', 39.99, NOW() - INTERVAL '30 days'),
('d0000000-0000-0000-0000-000000000006', 38.99, NOW() - INTERVAL '7 days');

-- ============================================================
-- Notification Preferences
-- ============================================================
INSERT INTO notification_preferences (user_id, order_updates, deals, restock_alerts, support_messages) VALUES
('a0000000-0000-0000-0000-000000000004', true, true, true, true),
('a0000000-0000-0000-0000-000000000005', true, false, true, true),
('a0000000-0000-0000-0000-000000000006', true, true, true, true);

-- ============================================================
-- Delivery Zones
-- ============================================================
INSERT INTO delivery_zones (store_id, zone_name, polygon, delivery_fee, estimated_minutes, is_active) VALUES
('b0000000-0000-0000-0000-000000000001', 'Zone A - Downtown', '{"type":"Polygon","coordinates":[[[-89.66,39.77],[-89.63,39.77],[-89.63,39.81],[-89.66,39.81],[-89.66,39.77]]]}', 5.99, 30, true),
('b0000000-0000-0000-0000-000000000001', 'Zone B - Suburbs', '{"type":"Polygon","coordinates":[[[-89.70,39.75],[-89.62,39.75],[-89.62,39.83],[-89.70,39.83],[-89.70,39.75]]]}', 9.99, 45, true),
('b0000000-0000-0000-0000-000000000001', 'Zone C - Extended', '{"type":"Polygon","coordinates":[[[-89.75,39.72],[-89.58,39.72],[-89.58,39.86],[-89.75,39.86],[-89.75,39.72]]]}', 14.99, 60, true);
