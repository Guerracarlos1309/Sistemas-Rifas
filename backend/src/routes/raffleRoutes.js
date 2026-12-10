import express from 'express';
import {
  getRaffles,
  getRaffleById,
  createRaffle,
  deleteRaffle,
  resetRaffle,
} from '../controllers/raffleController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getRaffles);
router.get('/:id', getRaffleById);
router.post('/', requireAdmin, createRaffle);
router.delete('/:id', requireAdmin, deleteRaffle);
router.post('/:id/reset', requireAdmin, resetRaffle);

export default router;
