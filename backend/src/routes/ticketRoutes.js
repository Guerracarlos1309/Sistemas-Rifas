import express from 'express';
import {
  getTickets,
  reserveTickets,
  updateTicketStatus,
  bulkUpdateTickets,
  assignTickets,
} from '../controllers/ticketController.js';

const router = express.Router({ mergeParams: true });

// Rutas de boletos para una rifa específica (/api/raffles/:raffleId/...)
router.get('/', getTickets);
router.post('/reserve', reserveTickets);
router.post('/assign', assignTickets);
router.patch('/:number', updateTicketStatus);
router.post('/bulk-update', bulkUpdateTickets);

export default router;
