-- =======================================================
-- ESQUEMA DE BASE DE DATOS POSTGRESQL - SISTEMA DE RIFAS
-- =======================================================

-- 1. Tabla de Rifas
CREATE TABLE IF NOT EXISTS raffles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    prize VARCHAR(255) NOT NULL,
    ticket_price NUMERIC(10, 2) NOT NULL,
    total_numbers INT NOT NULL DEFAULT 100,
    draw_date TIMESTAMP WITH TIME ZONE,
    image_url TEXT,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'finished')),
    admin_whatsapp VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Boletos / Números
CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    raffle_id INT NOT NULL REFERENCES raffles(id) ON DELETE CASCADE,
    number VARCHAR(10) NOT NULL,
    status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'paid', 'blocked')),
    buyer_name TEXT,
    buyer_phone TEXT,
    buyer_email VARCHAR(255),
    buyers JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    reserved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_raffle_number UNIQUE (raffle_id, number)
);

-- 3. Índices para optimizar consultas de números y estado
CREATE INDEX IF NOT EXISTS idx_tickets_raffle ON tickets(raffle_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(raffle_id, status);
CREATE INDEX IF NOT EXISTS idx_tickets_number ON tickets(raffle_id, number);

-- 4. Datos iniciales de demostración (Opcional)
INSERT INTO raffles (id, title, description, prize, ticket_price, total_numbers, draw_date, image_url, status, admin_whatsapp)
VALUES (
    1,
    'Gran Rifa Tecnológica 2026',
    '¡Participa por un iPhone 16 Pro Max o $1,200 USD en efectivo! Cada número tiene oportunidad única.',
    'iPhone 16 Pro Max 256GB',
    10.00,
    100,
    NOW() + INTERVAL '30 days',
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
    'active',
    '573001234567'
) ON CONFLICT (id) DO NOTHING;
