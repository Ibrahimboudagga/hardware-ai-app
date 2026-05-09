-- Migration 003: Store Branches
-- Creates store_branches, store_maps, delivery_zones, staff_assignments tables

CREATE TABLE store_branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    hours JSONB,
    is_active BOOLEAN DEFAULT true,
    supports_delivery BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE store_maps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID UNIQUE REFERENCES store_branches(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    width_px INTEGER NOT NULL,
    height_px INTEGER NOT NULL,
    scale_meters_per_px DECIMAL(10, 6),
    aisles JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE delivery_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    zone_name VARCHAR(100) NOT NULL,
    polygon JSONB NOT NULL,
    delivery_fee DECIMAL(10, 2) NOT NULL,
    estimated_minutes INTEGER,
    is_active BOOLEAN DEFAULT true
);

CREATE TABLE staff_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, store_id)
);

CREATE INDEX idx_store_branches_city ON store_branches(city);
CREATE INDEX idx_store_branches_active ON store_branches(is_active);
CREATE INDEX idx_delivery_zones_store ON delivery_zones(store_id);
CREATE INDEX idx_staff_assignments_user ON staff_assignments(user_id);
CREATE INDEX idx_staff_assignments_store ON staff_assignments(store_id);
