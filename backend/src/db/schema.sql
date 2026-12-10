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

-- 2b. Tabla de Personas / Clientes Frecuentes (uso interno administrador)
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2c. Tabla de Administradores (autenticación del módulo administrativo)
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL DEFAULT 'Administrador',
    password_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Índices para optimizar consultas de números, estado y personas
CREATE INDEX IF NOT EXISTS idx_tickets_raffle ON tickets(raffle_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(raffle_id, status);
CREATE INDEX IF NOT EXISTS idx_tickets_number ON tickets(raffle_id, number);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(LOWER(full_name));
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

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

-- 5. Generar boletos 00-99 para la rifa inicial (si aún no existen)
INSERT INTO tickets (raffle_id, number, status)
SELECT 1, LPAD(i::text, 2, '0'), 'available'
FROM generate_series(0, 99) AS i
ON CONFLICT (raffle_id, number) DO NOTHING;

-- 6. Sincronizar secuencia de IDs de raffles
SELECT setval(
    pg_get_serial_sequence('raffles', 'id'),
    COALESCE((SELECT MAX(id) FROM raffles), 1),
    true
);
