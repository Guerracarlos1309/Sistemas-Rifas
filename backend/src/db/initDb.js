import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

async function initDatabase() {
  console.log('🚀 Iniciando inicialización de la Base de Datos PostgreSQL...');

  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'rifas_db',
  });

  try {
    const client = await pool.connect();
    console.log('✅ Conexión establecida con PostgreSQL.');

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('⏳ Ejecutando script de esquema (schema.sql)...');
    await client.query(schemaSql);

    console.log('🎉 ¡Tablas e índices creados con éxito en PostgreSQL!');
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error al inicializar la base de datos PostgreSQL:');
    console.error(err.message);
    console.log('\n💡 Tip: Verifica que tu servidor PostgreSQL esté encendido y que la base de datos especificada en .env exista.');
    await pool.end();
    process.exit(1);
  }
}

initDatabase();
