import React from 'react';
import { Ticket, ShieldCheck, Sparkles, RefreshCw, Lock, LogOut } from 'lucide-react';

export const Navbar = ({ 
  raffles = [], 
  selectedRaffleId, 
  onSelectRaffle, 
  currentView, 
  onViewChange,
  onRefresh,
  isAdminLoggedIn = false,
  adminUser = null,
  onGoToAdminLogin,
  onAdminLogout,
}) => {
  return (
    <header className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 100, padding: '14px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => onViewChange('public')}>
          <div style={{ 
            width: 44, 
            height: 44, 
            borderRadius: 12, 
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)'
          }}>
            <Ticket size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
                Rifa<span style={{ color: '#10b981' }}>Master</span>
              </span>
              <span style={{ 
                fontSize: '0.7rem', 
                fontWeight: 700, 
                textTransform: 'uppercase', 
                letterSpacing: '0.05em', 
                background: 'rgba(16, 185, 129, 0.15)', 
                color: '#10b981', 
                padding: '2px 8px', 
                borderRadius: 999 
              }}>
                En Vivo
              </span>
            </div>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Lista de Números & Control Administrativo</p>
          </div>
        </div>

        {/* Selector de Rifas (si hay más de 1) */}
        {raffles.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Rifa:</span>
            <select
              value={selectedRaffleId || ''}
              onChange={(e) => onSelectRaffle(Number(e.target.value))}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                color: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: '0.84rem',
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                outline: 'none',
              }}
            >
              {raffles.map(r => (
                <option key={r.id} value={r.id} style={{ background: '#111726', color: '#fff' }}>
                  #{r.id} - {r.title} (${r.ticket_price} c/u)
                </option>
              ))}
            </select>

            <button 
              onClick={onRefresh} 
              title="Refrescar datos en vivo" 
              className="btn btn-secondary" 
              style={{ padding: '6px 10px', height: 34 }}
            >
              <RefreshCw size={15} />
            </button>
          </div>
        )}

        {/* Admin Access & View Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {!isAdminLoggedIn ? (
            /* Botón para ir al login de la zona administrativa */
            <button
              onClick={onGoToAdminLogin}
              className="btn btn-secondary"
              style={{
                fontSize: '0.85rem',
                padding: '8px 14px',
                borderColor: 'rgba(245, 158, 11, 0.4)',
                color: '#fbbf24',
              }}
              title="Ir al login del módulo administrativo"
            >
              <Lock size={15} color="#f59e0b" />
              Acceso Administrador
            </button>
          ) : (
            /* Controles cuando el administrador ya inició sesión */
            <>
              {adminUser?.username && (
                <span style={{
                  fontSize: '0.76rem',
                  color: '#fbbf24',
                  background: 'rgba(245, 158, 11, 0.12)',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontWeight: 700,
                }}>
                  @{adminUser.username}
                </span>
              )}

              <button
                onClick={() => onViewChange('public')}
                className={`btn ${currentView === 'public' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.82rem', padding: '7px 12px' }}
                title="Ver la lista tal como la ven los compradores"
              >
                <Sparkles size={15} />
                Vista Pública
              </button>
              
              <button
                onClick={() => onViewChange('admin')}
                className={`btn ${currentView === 'admin' ? 'btn-gold' : 'btn-secondary'}`}
                style={{ fontSize: '0.82rem', padding: '7px 12px' }}
                title="Ir al panel de gestión y asignación de números"
              >
                <ShieldCheck size={15} />
                Zona Administrativa
              </button>

              <button
                onClick={onAdminLogout}
                className="btn btn-secondary"
                style={{
                  fontSize: '0.82rem',
                  padding: '7px 10px',
                  color: '#f87171',
                  borderColor: 'rgba(239, 68, 68, 0.3)',
                }}
                title="Cerrar sesión de administrador"
              >
                <LogOut size={14} />
              </button>
            </>
          )}
        </div>

      </div>
    </header>
  );
};
