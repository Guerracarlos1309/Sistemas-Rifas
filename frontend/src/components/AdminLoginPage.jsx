import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ArrowLeft,
  LogIn,
} from 'lucide-react';
import { api } from '../services/api';

/**
 * Página dedicada de inicio de sesión para ingresar a la zona administrativa (/admin).
 */
export const AdminLoginPage = ({ onLoginSuccess, onBackToPublic }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError('Ingresa tu usuario y contraseña de administrador.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.loginAdmin({
        username: username.trim(),
        password,
      });
      if (onLoginSuccess) {
        onLoginSuccess(response.admin);
      }
    } catch (err) {
      setError(err.message || 'Credenciales inválidas. Verifica tu usuario y contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 200px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 12px',
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: 440,
          padding: '34px 30px',
          background: '#111726',
          border: '1.5px solid rgba(245, 158, 11, 0.35)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), 0 0 36px rgba(245, 158, 11, 0.12)',
          borderRadius: 22,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 26 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 10px 26px rgba(245, 158, 11, 0.35)',
            }}
          >
            <ShieldCheck size={32} color="#ffffff" />
          </div>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#fbbf24',
              background: 'rgba(245, 158, 11, 0.15)',
              padding: '3px 10px',
              borderRadius: 999,
              marginBottom: 10,
            }}
          >
            Zona Administrativa
          </span>
          <h1 style={{ fontSize: '1.6rem', color: '#ffffff', margin: '0 0 6px' }}>
            Iniciar Sesión
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
            Ingresa tus credenciales para acceder al panel de control de rifas, compradores y reportes.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '11px 14px',
              borderRadius: 10,
              fontSize: '0.85rem',
              marginBottom: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertCircle size={17} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                fontSize: '0.84rem',
                color: 'var(--text-muted)',
                marginBottom: 7,
                fontWeight: 600,
              }}
            >
              Usuario Administrador
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={17}
                color="var(--text-dim)"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                autoComplete="username"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '11px 14px 11px 38px',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
            <label
              style={{
                display: 'block',
                fontSize: '0.84rem',
                color: 'var(--text-muted)',
                marginBottom: 7,
                fontWeight: 600,
              }}
            >
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={17}
                color="var(--text-dim)"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '11px 40px 11px 38px',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                tabIndex={-1}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
                title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-gold"
            style={{ width: '100%', padding: '12px', fontSize: '0.98rem', marginBottom: 12 }}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Verificando...</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>Ingresar a Zona Administrativa</span>
              </>
            )}
          </button>

          {onBackToPublic && (
            <button
              type="button"
              onClick={onBackToPublic}
              disabled={loading}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '10px', fontSize: '0.88rem' }}
            >
              <ArrowLeft size={15} />
              <span>Volver a la Vista Pública</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
