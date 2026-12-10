import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testDatabaseConnection } from './config/db.js';
import raffleRoutes from './routes/raffleRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { store } from './services/storeService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Logging de peticiones
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/raffles', raffleRoutes);
app.use('/api/raffles/:raffleId/tickets', ticketRoutes);
app.use('/api/customers', customerRoutes);

// Endpoint de estado y salud
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Rifas API Backend',
  });
});

// Manejador de errores global
app.use((err, req, res, next) => {
  console.error('Error no controlado:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno en el servidor.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Iniciar servidor
app.listen(PORT, async () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Servidor de Rifas escuchando en http://localhost:${PORT}`);
  console.log(`📡 API Endpoints base: http://localhost:${PORT}/api/raffles`);
  console.log(`======================================================`);
  
  // Probar conexión a PostgreSQL y asegurar administrador inicial
  await testDatabaseConnection();
  await store.ensureDefaultAdmin();
});
