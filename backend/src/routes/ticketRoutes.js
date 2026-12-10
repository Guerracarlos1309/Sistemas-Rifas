import express from 'express';
import {
  getTickets,
  reserveTickets,
  updateTicketStatus,
  bulkUpdateTickets,
  assignTickets,
} from '../controllers/ticketController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router({ mergeParams: true });

// Rutas de boletos para una rifa específica (/api/raffles/:raffleId/...)
router.get('/', getTickets);
router.post('/reserve', reserveTickets);
router.post('/assign', requireAdmin, assignTickets);
router.patch('/:number', requireAdmin, updateTicketStatus);
router.post('/bulk-update', requireAdmin, bulkUpdateTickets);

export default router;
