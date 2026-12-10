import express from 'express';
import { loginAdmin, getCurrentAdmin } from '../controllers/authController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.get('/me', requireAdmin, getCurrentAdmin);

export default router;
