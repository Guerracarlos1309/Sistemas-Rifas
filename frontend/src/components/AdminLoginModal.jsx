import React, { useState } from 'react';
import { Lock, ShieldCheck, Key, X, AlertCircle } from 'lucide-react';

export const AdminLoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    // Clave de administrador predeterminada: admin o 1234
    const validPins = ['admin', '1234', 'admin123'];
    if (validPins.includes(pin.trim().toLowerCase())) {
      onLoginSuccess();
      setPin('');
      onClose();
    } else {
      setError('Clave incorrecta. (Clave por defecto: admin o 1234)');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 250,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
    }}>
      <div className="glass-panel" style={{
        maxWidth: 420,
        width: '100%',
        padding: '28px',
        background: '#111726',
        border: '1.5px solid rgba(245, 158, 11, 0.4)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 25px rgba(245, 158, 11, 0.2)',
        position: 'relative',
        borderRadius: 18,
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
            boxShadow: '0 8px 20px rgba(245, 158, 11, 0.35)',
          }}>
            <Lock size={28} color="#ffffff" />
          </div>
          <h2 style={{ fontSize: '1.4rem', color: '#ffffff', marginBottom: 6 }}>
            Acceso Administrativo
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Esta sección es exclusiva para el administrador para cargar ventas y gestionar boletos.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid #ef4444',
            color: '#fca5a5',
            padding: '10px 14px',
            borderRadius: 10,
            fontSize: '0.84rem',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>
              PIN o Contraseña de Administrador
            </label>
            <div style={{ position: 'relative' }}>
              <Key size={18} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                autoFocus
                placeholder="Ingresa clave (ej: admin ó 1234)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '12px 14px 12px 40px',
                  color: '#ffffff',
                  fontSize: '1rem',
                  outline: 'none',
                  fontFamily: 'var(--font-body)',
                }}
              />
            </div>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 6 }}>
              💡 Clave predeterminada: <code>admin</code> o <code>1234</code>
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '10px' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-gold"
              style={{ flex: 1, padding: '10px' }}
            >
              <ShieldCheck size={18} /> Entrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
