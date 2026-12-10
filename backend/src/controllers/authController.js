import { store } from '../services/storeService.js';
import { signAdminToken } from '../services/authService.js';

export const loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Ingresa tu usuario y contraseña de administrador.',
      });
    }

    const admin = await store.authenticateAdmin(username, password);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos.',
      });
    }

    const token = signAdminToken(admin);
    res.json({
      success: true,
      message: `Bienvenido, ${admin.full_name}.`,
      token,
      admin,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCurrentAdmin = (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  });
};
