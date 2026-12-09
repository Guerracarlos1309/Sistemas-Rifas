import React, { useState, useMemo } from 'react';
import { Search, Sparkles, Filter, Lock, Clock, CheckCircle2, Check } from 'lucide-react';

export const NumberGrid = ({
  tickets = [],
  selectedNumbers = [],
  onToggleNumber,
  onPickRandom,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // all, available, reserved, paid, blocked

  // Filtrado reactivo de números
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      // Filtro por estado
      if (activeFilter !== 'all' && ticket.status !== activeFilter) {
        return false;
      }
      // Filtro por término de búsqueda (número o nombre de comprador si aplica)
      if (searchTerm.trim() !== '') {
        const term = searchTerm.trim().toLowerCase();
        const matchesNumber = ticket.number.includes(term);
        const matchesBuyer = ticket.buyer_name && ticket.buyer_name.toLowerCase().includes(term);
        return matchesNumber || matchesBuyer;
      }
      return true;
    });
  }, [tickets, activeFilter, searchTerm]);

  // Contadores para los botones de filtro
  const counts = useMemo(() => {
    return {
      all: tickets.length,
      available: tickets.filter(t => t.status === 'available').length,
      reserved: tickets.filter(t => t.status === 'reserved').length,
      paid: tickets.filter(t => t.status === 'paid').length,
      blocked: tickets.filter(t => t.status === 'blocked').length,
    };
  }, [tickets]);

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '80px' }}>
      
      {/* Header & Controls Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: 10 }}>
            Tablero de Números
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 400 }}>
              (Haz clic en los números disponibles para elegirlos)
            </span>
          </h2>
        </div>

        {/* Lucky Random Pick Button */}
        <button
          onClick={onPickRandom}
          className="btn btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          title="Elige un número al azar de los disponibles"
        >
          <Sparkles size={16} />
          ¡Elegir número al azar!
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        
        {/* Search Input */}
        <div style={{ position: 'relative', minWidth: 240, flex: '1 1 240px', maxWidth: 360 }}>
          <Search size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Buscar número (ej: 07, 45)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: '9px 12px 9px 36px',
              color: '#ffffff',
              fontSize: '0.88rem',
              outline: 'none',
              fontFamily: 'var(--font-body)',
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
          />
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            onClick={() => setActiveFilter('all')}
            className="btn btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              background: activeFilter === 'all' ? 'rgba(255, 255, 255, 0.2)' : undefined,
              borderColor: activeFilter === 'all' ? '#ffffff' : undefined,
            }}
          >
            Todos ({counts.all})
          </button>
          
          <button
            onClick={() => setActiveFilter('available')}
            className="btn btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              color: '#34d399',
              background: activeFilter === 'available' ? 'rgba(16, 185, 129, 0.25)' : undefined,
              borderColor: activeFilter === 'available' ? '#10b981' : undefined,
            }}
          >
            Disponibles ({counts.available})
          </button>

          <button
            onClick={() => setActiveFilter('reserved')}
            className="btn btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              color: '#fb923c',
              background: activeFilter === 'reserved' ? 'rgba(249, 115, 22, 0.25)' : undefined,
              borderColor: activeFilter === 'reserved' ? '#f97316' : undefined,
            }}
          >
            Reservados ({counts.reserved})
          </button>

          <button
            onClick={() => setActiveFilter('paid')}
            className="btn btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              color: '#c084fc',
              background: activeFilter === 'paid' ? 'rgba(139, 92, 246, 0.25)' : undefined,
              borderColor: activeFilter === 'paid' ? '#8b5cf6' : undefined,
            }}
          >
            Pagados ({counts.paid})
          </button>

          <button
            onClick={() => setActiveFilter('blocked')}
            className="btn btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              color: '#94a3b8',
              background: activeFilter === 'blocked' ? 'rgba(100, 116, 139, 0.3)' : undefined,
              borderColor: activeFilter === 'blocked' ? '#94a3b8' : undefined,
            }}
          >
            Bloqueados ({counts.blocked})
          </button>
        </div>

      </div>

      {/* Grid of Number Tiles */}
      {filteredTickets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: 8 }}>No se encontraron números con ese criterio.</p>
          <button onClick={() => { setSearchTerm(''); setActiveFilter('all'); }} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(62px, 1fr))',
          gap: 10,
        }}>
          {filteredTickets.map((ticket) => {
            const isSelected = selectedNumbers.includes(ticket.number);
            const isAvailable = ticket.status === 'available';

            // Estilos según el estado
            let bg = 'rgba(255, 255, 255, 0.04)';
            let borderColor = 'rgba(255, 255, 255, 0.1)';
            let textColor = '#ffffff';
            let cursor = 'pointer';
            let icon = null;
            let tooltip = `Número #${ticket.number} disponible`;

            if (isSelected) {
              bg = 'linear-gradient(135deg, #f59e0b, #d97706)';
              borderColor = '#fbbf24';
              textColor = '#ffffff';
              icon = <Check size={12} strokeWidth={3} />;
              tooltip = `Número #${ticket.number} seleccionado en tu lista`;
            } else if (ticket.status === 'available') {
              bg = 'rgba(16, 185, 129, 0.1)';
              borderColor = 'rgba(16, 185, 129, 0.35)';
              textColor = '#34d399';
            } else if (ticket.status === 'reserved') {
              bg = 'rgba(249, 115, 22, 0.12)';
              borderColor = 'rgba(249, 115, 22, 0.4)';
              textColor = '#fb923c';
              cursor = 'not-allowed';
              icon = <Clock size={11} />;
              tooltip = `Número #${ticket.number} reservado temporalmente`;
            } else if (ticket.status === 'paid') {
              bg = 'rgba(139, 92, 246, 0.15)';
              borderColor = 'rgba(139, 92, 246, 0.45)';
              textColor = '#c084fc';
              cursor = 'not-allowed';
              icon = <CheckCircle2 size={11} />;
              tooltip = `Número #${ticket.number} ya fue vendido y pagado`;
            } else if (ticket.status === 'blocked') {
              bg = 'rgba(100, 116, 139, 0.1)';
              borderColor = 'rgba(100, 116, 139, 0.25)';
              textColor = '#64748b';
              cursor = 'not-allowed';
              icon = <Lock size={11} />;
              tooltip = `Número #${ticket.number} bloqueado por el administrador`;
            }

            return (
              <button
                key={ticket.number}
                type="button"
                onClick={() => isAvailable && onToggleNumber(ticket.number)}
                disabled={!isAvailable && !isSelected}
                title={tooltip}
                style={{
                  position: 'relative',
                  aspectRatio: '1 / 1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: bg,
                  border: `1.5px solid ${borderColor}`,
                  borderRadius: 12,
                  color: textColor,
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  cursor: cursor,
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: isSelected ? '0 0 16px rgba(245, 158, 11, 0.5)' : 'none',
                  transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                }}
                onMouseEnter={(e) => {
                  if (isAvailable && !isSelected) {
                    e.currentTarget.style.transform = 'translateY(-3px) scale(1.04)';
                    e.currentTarget.style.borderColor = '#10b981';
                    e.currentTarget.style.boxShadow = '0 6px 15px rgba(16, 185, 129, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isAvailable && !isSelected) {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.borderColor = borderColor;
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                <span>{ticket.number}</span>
                {icon && (
                  <span style={{ position: 'absolute', top: 5, right: 5, opacity: 0.9 }}>
                    {icon}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Legend at bottom of grid */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--border-color)', fontSize: '0.82rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(16, 185, 129, 0.3)', border: '1px solid #10b981' }} />
          <span style={{ color: 'var(--text-muted)' }}>Disponible (Click para elegir)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: '#f59e0b', border: '1px solid #fbbf24' }} />
          <span style={{ color: 'var(--text-muted)' }}>Tu Selección</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(249, 115, 22, 0.3)', border: '1px solid #f97316' }} />
          <span style={{ color: 'var(--text-muted)' }}>Reservado</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(139, 92, 246, 0.3)', border: '1px solid #8b5cf6' }} />
          <span style={{ color: 'var(--text-muted)' }}>Pagado</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(100, 116, 139, 0.3)', border: '1px solid #64748b' }} />
          <span style={{ color: 'var(--text-muted)' }}>Bloqueado</span>
        </div>
      </div>

    </div>
  );
};
