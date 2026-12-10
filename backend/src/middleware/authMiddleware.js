import { verifyAdminToken } from '../services/authService.js';

export const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      message: 'Sesión administrativa no autorizada o expirada. Inicia sesión nuevamente.',
    });
  }

  req.admin = {
    id: payload.sub,
    username: payload.username,
    full_name: payload.full_name,
    role: payload.role,
  };
  next();
};
