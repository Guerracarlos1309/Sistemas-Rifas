import express from 'express';
import {
  getRaffles,
  getRaffleById,
  createRaffle,
  deleteRaffle,
  resetRaffle,
} from '../controllers/raffleController.js';

const router = express.Router();

router.get('/', getRaffles);
router.get('/:id', getRaffleById);
router.post('/', createRaffle);
router.delete('/:id', deleteRaffle);
router.post('/:id/reset', resetRaffle);

export default router;
