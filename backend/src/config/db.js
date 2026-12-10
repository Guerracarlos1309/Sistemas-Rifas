import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Configuración de la conexión PostgreSQL
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'rifas_db',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 4000,
};

export const pool = new Pool(poolConfig);

// Estado de conexión a PostgreSQL
export let isDatabaseConnected = false;

// Verificación inicial de conexión
export const testDatabaseConnection = async () => {
  try {
    const client = await pool.connect();
    const res = await client.query('SELECT NOW() as current_time');
    try {
      await client.query(`
        ALTER TABLE tickets ADD COLUMN IF NOT EXISTS buyers JSONB DEFAULT '[]'::jsonb;
        ALTER TABLE tickets ALTER COLUMN buyer_name TYPE TEXT;
        ALTER TABLE tickets ALTER COLUMN buyer_phone TYPE TEXT;
        CREATE TABLE IF NOT EXISTS customers (
          id SERIAL PRIMARY KEY,
          full_name VARCHAR(255) NOT NULL,
          phone VARCHAR(50),
          email VARCHAR(255),
          notes TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(LOWER(full_name));
        CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
        CREATE TABLE IF NOT EXISTS admins (
          id SERIAL PRIMARY KEY,
          username VARCHAR(100) NOT NULL UNIQUE,
          full_name VARCHAR(255) NOT NULL DEFAULT 'Administrador',
          password_hash TEXT NOT NULL,
          role VARCHAR(50) NOT NULL DEFAULT 'admin',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } catch (migrationErr) {
      // Si la tabla aún no existe, se ignora hasta ejecutar initDb
    }
    client.release();
    isDatabaseConnected = true;
    console.log('✅ [PostgreSQL] Conectado exitosamente a la base de datos a las:', res.rows[0].current_time);
    return true;
  } catch (error) {
    isDatabaseConnected = false;
    console.warn('⚠️ [PostgreSQL] No se pudo conectar a la base de datos local:', error.message);
    console.warn('ℹ️ [Modo Híbrido] El backend continuará operando en memoria (Fallback Store) para permitirte probar de inmediato la interfaz y el panel administrativo sin bloqueos.');
    return false;
  }
};

export const query = (text, params) => pool.query(text, params);
