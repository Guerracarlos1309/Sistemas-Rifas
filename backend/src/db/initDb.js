import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

async function ensureDatabaseExists(baseConfig, dbName) {
  const safeDbName = String(dbName || 'rifas_db').trim();
  if (!/^[a-zA-Z0-9_]+$/.test(safeDbName)) {
    throw new Error(`Nombre de base de datos inválido: "${safeDbName}".`);
  }

  const adminPool = new Pool({
    ...baseConfig,
    database: 'postgres',
  });

  try {
    const checkRes = await adminPool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [safeDbName]
    );

    if (checkRes.rowCount === 0) {
      console.log(`📦 Creando base de datos "${safeDbName}" en PostgreSQL...`);
      await adminPool.query(`CREATE DATABASE "${safeDbName}"`);
      console.log(`✅ Base de datos "${safeDbName}" creada.`);
    } else {
      console.log(`ℹ️ La base de datos "${safeDbName}" ya existe.`);
    }
  } finally {
    await adminPool.end();
  }
}

async function initDatabase() {
  console.log('🚀 Iniciando inicialización de la Base de Datos PostgreSQL...');

  const baseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  };
  const dbName = process.env.DB_NAME || 'rifas_db';

  let pool = null;

  try {
    await ensureDatabaseExists(baseConfig, dbName);

    pool = new Pool({
      ...baseConfig,
      database: dbName,
    });

    const client = await pool.connect();
    console.log(`✅ Conexión establecida con PostgreSQL (${dbName}).`);

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('⏳ Ejecutando script de esquema (schema.sql)...');
    await client.query(schemaSql);

    console.log('🎉 ¡Base de datos, tablas, índices y boletos iniciales listos en PostgreSQL!');
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error al inicializar la base de datos PostgreSQL:');
    console.error(err.message);
    console.log('\n💡 Tip: Verifica que tu servidor PostgreSQL esté encendido y que el usuario/contraseña en backend/.env sean correctos.');
    if (pool) await pool.end();
    process.exit(1);
  }
}

initDatabase();
