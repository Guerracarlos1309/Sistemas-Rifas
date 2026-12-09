import React, { useState, useMemo } from 'react';
import { 
  Search, 
  LayoutGrid, 
  List, 
  CheckCircle2, 
  Clock, 
  Lock, 
  User, 
  Users,
  MessageSquare, 
  Award, 
  Calendar, 
  DollarSign, 
  Sparkles,
  ExternalLink,
  X,
  Share2
} from 'lucide-react';
import { getTicketBuyers, formatTicketBuyersSummary } from '../utils/ticketBuyers';

export const PublicNumbersView = ({
  raffle,
  tickets = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'bought' | 'available'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [selectedTicketDetail, setSelectedTicketDetail] = useState(null);

  // Totales
  const totalNumbers = tickets.length || raffle?.total_numbers || 100;
  const availableTickets = tickets.filter(t => t.status === 'available');
  const boughtTickets = tickets.filter(t => t.status === 'paid' || t.status === 'reserved');
  const paidCount = tickets.filter(t => t.status === 'paid').length;
  const percentSold = totalNumbers > 0 ? Math.round((boughtTickets.length / totalNumbers) * 100) : 0;

  // Filtrado reactivo
  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      // Filtro de botones
      if (filterMode === 'bought' && t.status !== 'paid' && t.status !== 'reserved') {
        return false;
      }
      if (filterMode === 'available' && t.status !== 'available') {
        return false;
      }

      // Filtro de búsqueda
      if (searchTerm.trim() !== '') {
        const term = searchTerm.trim().toLowerCase();
        const matchNum = t.number.includes(term);
        const matchBuyer = t.buyer_name && t.buyer_name.toLowerCase().includes(term);
        const matchCoBuyer = getTicketBuyers(t).some(b => b.name.toLowerCase().includes(term));
        return matchNum || matchBuyer || matchCoBuyer;
      }
      return true;
    });
  }, [tickets, filterMode, searchTerm]);

  // Si busca un nombre, calcular cuántos números tiene esa persona
  const searchResultsCount = useMemo(() => {
    if (!searchTerm.trim()) return null;
    const term = searchTerm.trim().toLowerCase();
    const matches = tickets.filter(t => {
      const matchSummary = t.buyer_name && t.buyer_name.toLowerCase().includes(term);
      const matchCoBuyer = getTicketBuyers(t).some(b => b.name.toLowerCase().includes(term));
      return matchSummary || matchCoBuyer;
    });
    if (matches.length > 0) {
      const matchedBuyer = getTicketBuyers(matches[0]).find(b => b.name.toLowerCase().includes(term));
      return {
        count: matches.length,
        numbers: matches.map(m => `#${m.number}`).join(', '),
        name: matchedBuyer?.name || matches[0].buyer_name
      };
    }
    return null;
  }, [tickets, searchTerm]);

  if (!raffle) {
    return (
      <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>No hay rifa seleccionada.</p>
      </div>
    );
  }

  const formattedDate = raffle.draw_date
    ? new Date(raffle.draw_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Próximamente';

  const cleanAdminPhone = raffle.admin_whatsapp ? String(raffle.admin_whatsapp).replace(/\D/g, '') : '';
  const generalWaUrl = cleanAdminPhone
    ? `https://api.whatsapp.com/send?phone=${cleanAdminPhone}&text=${encodeURIComponent(`¡Hola! Quisiera información o consultar números disponibles para la rifa "${raffle.title}".`)}`
    : null;

  return (
    <div style={{ marginBottom: 60 }}>

      {/* ===================== HERO CARD ===================== */}
      <div className="glass-panel" style={{
        padding: '28px',
        marginBottom: 24,
        position: 'relative',
        overflow: 'hidden',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
      }}>
        {/* Glow decoration */}
        <div style={{
          position: 'absolute',
          top: -30,
          right: -30,
          width: 220,
          height: 220,
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', padding: '4px 12px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 700, marginBottom: 12 }}>
              <Award size={15} />
              PREMIO OFICIAL: {raffle.prize}
            </div>

            <h1 style={{ fontSize: '2.1rem', color: '#ffffff', lineHeight: 1.2, marginBottom: 12 }}>
              {raffle.title}
            </h1>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', marginBottom: 20, maxWidth: 540 }}>
              {raffle.description || 'Consulta a continuación la lista completa de números y las personas asignadas por el organizador. Transparencia en tiempo real.'}
            </p>

            {/* Badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: 12,
                padding: '8px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}>
                <DollarSign size={18} color="#10b981" />
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Valor por Número</span>
                  <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff' }}>${parseFloat(raffle.ticket_price).toFixed(2)}</span>
                </div>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: 12,
                padding: '8px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}>
                <Calendar size={18} color="#38bdf8" />
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Fecha del Sorteo</span>
                  <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>{formattedDate}</span>
                </div>
              </div>

              {generalWaUrl && (
                <a
                  href={generalWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ borderRadius: 12, padding: '8px 16px', fontSize: '0.88rem' }}
                >
                  <MessageSquare size={17} />
                  <span>Contactar Organizador</span>
                </a>
              )}
            </div>
          </div>

          {/* Right: Progress & Stats */}
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: 16, border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.88rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Avance de la Rifa</span>
              <span style={{ fontWeight: 800, color: '#10b981' }}>{percentSold}% Asignado / Vendido</span>
            </div>

            <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
              <div style={{
                height: '100%',
                width: `${percentSold}%`,
                background: 'linear-gradient(90deg, #10b981, #f59e0b)',
                borderRadius: 999,
                transition: 'width 0.4s ease',
              }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, textAlign: 'center' }}>
              <div style={{ padding: '8px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 10 }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981', display: 'block' }}>
                  {availableTickets.length}
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Disponibles</span>
              </div>

              <div style={{ padding: '8px', background: 'rgba(168, 85, 247, 0.1)', borderRadius: 10 }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#c084fc', display: 'block' }}>
                  {boughtTickets.length}
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Asignados</span>
              </div>

              <div style={{ padding: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: 10 }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', display: 'block' }}>
                  {totalNumbers}
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Números</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== TOOLBAR & CONTROLS ===================== */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: 20 }}>
        
        {/* Search Input */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={18} color="var(--text-dim)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Buscar por tu nombre o número (ej: Carlos, María, 07, 45)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1.5px solid var(--border-color)',
                borderRadius: 12,
                padding: '12px 16px 12px 42px',
                color: '#ffffff',
                fontSize: '0.98rem',
                outline: 'none',
                fontFamily: 'var(--font-body)',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Search Results Alert banner if a person was found */}
        {searchResultsCount && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid #10b981',
            borderRadius: 10,
            padding: '10px 16px',
            color: '#86efac',
            fontSize: '0.88rem',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            <Sparkles size={18} color="#10b981" />
            <div>
              <strong>¡Encontrados {searchResultsCount.count} número(s) para {searchResultsCount.name}!</strong>
              <div style={{ fontSize: '0.82rem', marginTop: 2, color: '#ffffff' }}>
                Boletos: <strong>{searchResultsCount.numbers}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Filter Pills and View Mode Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          {/* Status Filter buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              onClick={() => setFilterMode('all')}
              className="btn btn-secondary"
              style={{
                padding: '7px 14px',
                fontSize: '0.82rem',
                background: filterMode === 'all' ? 'rgba(255, 255, 255, 0.18)' : undefined,
                borderColor: filterMode === 'all' ? '#ffffff' : undefined,
                color: filterMode === 'all' ? '#ffffff' : undefined,
              }}
            >
              Todos ({totalNumbers})
            </button>

            <button
              onClick={() => setFilterMode('bought')}
              className="btn btn-secondary"
              style={{
                padding: '7px 14px',
                fontSize: '0.82rem',
                color: '#c084fc',
                background: filterMode === 'bought' ? 'rgba(168, 85, 247, 0.25)' : undefined,
                borderColor: filterMode === 'bought' ? '#a855f7' : undefined,
              }}
            >
              Comprados ({boughtTickets.length})
            </button>

            <button
              onClick={() => setFilterMode('available')}
              className="btn btn-secondary"
              style={{
                padding: '7px 14px',
                fontSize: '0.82rem',
                color: '#34d399',
                background: filterMode === 'available' ? 'rgba(16, 185, 129, 0.25)' : undefined,
                borderColor: filterMode === 'available' ? '#10b981' : undefined,
              }}
            >
              Disponibles ({availableTickets.length})
            </button>
          </div>

          {/* View mode toggle */}
          <div style={{ display: 'flex', gap: 6, background: 'rgba(255, 255, 255, 0.05)', padding: 4, borderRadius: 10 }}>
            <button
              onClick={() => setViewMode('grid')}
              className="btn"
              style={{
                padding: '6px 12px',
                fontSize: '0.8rem',
                background: viewMode === 'grid' ? 'var(--primary)' : 'transparent',
                color: '#ffffff',
                boxShadow: viewMode === 'grid' ? '0 2px 8px var(--primary-glow)' : 'none',
              }}
              title="Ver en formato de cuadrícula visual"
            >
              <LayoutGrid size={15} /> Tablero
            </button>
            <button
              onClick={() => setViewMode('table')}
              className="btn"
              style={{
                padding: '6px 12px',
                fontSize: '0.8rem',
                background: viewMode === 'table' ? 'var(--primary)' : 'transparent',
                color: '#ffffff',
                boxShadow: viewMode === 'table' ? '0 2px 8px var(--primary-glow)' : 'none',
              }}
              title="Ver en formato de lista / directorio"
            >
              <List size={15} /> Directorio Lista
            </button>
          </div>
        </div>
      </div>

      {/* ===================== NUMBERS CONTENT ===================== */}

      {filteredTickets.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: 12 }}>No se encontraron números con ese criterio.</p>
          <button
            onClick={() => { setSearchTerm(''); setFilterMode('all'); }}
            className="btn btn-secondary"
            style={{ fontSize: '0.85rem' }}
          >
            Restablecer búsqueda
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* VISTA TABLERO / CUADRÍCULA */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
          gap: 12,
        }}>
          {filteredTickets.map(ticket => {
            const isAvailable = ticket.status === 'available';
            const isPaid = ticket.status === 'paid';
            const isReserved = ticket.status === 'reserved';
            const isBlocked = ticket.status === 'blocked';

            // Estilos de la tarjeta
            let cardBg = 'rgba(255, 255, 255, 0.03)';
            let borderColor = 'rgba(255, 255, 255, 0.08)';
            let statusText = 'Disponible';
            let statusColor = '#34d399';
            let statusBg = 'rgba(16, 185, 129, 0.15)';

            if (isPaid) {
              cardBg = 'linear-gradient(145deg, rgba(168, 85, 247, 0.15), rgba(88, 28, 135, 0.25))';
              borderColor = 'rgba(168, 85, 247, 0.4)';
              statusText = 'Comprado';
              statusColor = '#c084fc';
              statusBg = 'rgba(168, 85, 247, 0.25)';
            } else if (isReserved) {
              cardBg = 'linear-gradient(145deg, rgba(249, 115, 22, 0.15), rgba(154, 52, 18, 0.25))';
              borderColor = 'rgba(249, 115, 22, 0.4)';
              statusText = 'Apartado';
              statusColor = '#fb923c';
              statusBg = 'rgba(249, 115, 22, 0.25)';
            } else if (isBlocked) {
              cardBg = 'rgba(100, 116, 139, 0.1)';
              borderColor = 'rgba(100, 116, 139, 0.25)';
              statusText = 'Bloqueado';
              statusColor = '#94a3b8';
              statusBg = 'rgba(100, 116, 139, 0.2)';
            }

            return (
              <div
                key={ticket.number}
                onClick={() => setSelectedTicketDetail(ticket)}
                style={{
                  background: cardBg,
                  border: `1.5px solid ${borderColor}`,
                  borderRadius: 14,
                  padding: '14px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  minHeight: 120,
                  justifyContent: 'space-between',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = isAvailable 
                    ? '0 8px 20px rgba(16, 185, 129, 0.2)' 
                    : '0 8px 20px rgba(168, 85, 247, 0.25)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Número en grande */}
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.75rem',
                  fontWeight: 900,
                  color: isAvailable ? '#34d399' : '#ffffff',
                  lineHeight: 1,
                  marginTop: 2,
                }}>
                  #{ticket.number}
                </div>

                {/* Badge de estado */}
                <div style={{
                  display: 'inline-block',
                  background: statusBg,
                  color: statusColor,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 6,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}>
                  {statusText}
                </div>

                {/* Comprador (Si fue cargado por el administrador) */}
                {(() => {
                  const ticketBuyers = getTicketBuyers(ticket);
                  const buyersSummary = formatTicketBuyersSummary(ticket);
                  const isSociety = ticketBuyers.length > 1;
                  return (
                    <div style={{
                      width: '100%',
                      marginTop: 6,
                      paddingTop: 6,
                      borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                    }}>
                      {ticketBuyers.length > 0 ? (
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 2,
                        }}>
                          {isSociety && (
                            <span style={{
                              fontSize: '0.62rem',
                              fontWeight: 700,
                              color: '#38bdf8',
                              background: 'rgba(56, 189, 248, 0.14)',
                              padding: '1px 6px',
                              borderRadius: 999,
                            }}>
                              Sociedad ({ticketBuyers.length})
                            </span>
                          )}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                            color: '#ffffff',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                          }}>
                            {isSociety
                              ? <Users size={12} color="#38bdf8" style={{ flexShrink: 0 }} />
                              : <User size={12} color="#c084fc" style={{ flexShrink: 0 }} />
                            }
                            <span style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '94px',
                            }} title={buyersSummary}>
                              {buyersSummary}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>
                          Libre
                        </span>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      ) : (
        /* VISTA LISTA / TABLA DE DIRECTORIO */
        <div className="glass-panel" style={{ padding: '20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '12px 14px' }}>Número</th>
                <th style={{ padding: '12px 14px' }}>Estado</th>
                <th style={{ padding: '12px 14px' }}>Persona / Comprador Asignado</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map(ticket => {
                const isAvailable = ticket.status === 'available';
                const isPaid = ticket.status === 'paid';
                const isReserved = ticket.status === 'reserved';
                const isBlocked = ticket.status === 'blocked';

                let statusBadge = { text: 'Disponible', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' };
                if (isPaid) statusBadge = { text: 'Comprado / Pagado', color: '#c084fc', bg: 'rgba(168, 85, 247, 0.2)' };
                if (isReserved) statusBadge = { text: 'Apartado / Reservado', color: '#fb923c', bg: 'rgba(249, 115, 22, 0.2)' };
                if (isBlocked) statusBadge = { text: 'Bloqueado', color: '#94a3b8', bg: 'rgba(100, 116, 139, 0.2)' };

                const singleWaUrl = cleanAdminPhone
                  ? `https://api.whatsapp.com/send?phone=${cleanAdminPhone}&text=${encodeURIComponent(`Hola, me interesa comprar el número #${ticket.number} de la rifa "${raffle.title}".`)}`
                  : null;

                return (
                  <tr
                    key={ticket.number}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Número */}
                    <td style={{ padding: '12px 14px', fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 800, color: '#ffffff' }}>
                      #{ticket.number}
                    </td>

                    {/* Estado */}
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: 6,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        background: statusBadge.bg,
                        color: statusBadge.color,
                      }}>
                        {statusBadge.text}
                      </span>
                    </td>

                    {/* Comprador cargado */}
                    <td style={{ padding: '12px 14px' }}>
                      {(() => {
                        const ticketBuyers = getTicketBuyers(ticket);
                        const isSociety = ticketBuyers.length > 1;
                        if (ticketBuyers.length === 0) {
                          return (
                            <span style={{ color: 'var(--text-dim)', fontStyle: 'italic', fontSize: '0.85rem' }}>
                              — Disponible para compra —
                            </span>
                          );
                        }
                        return (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              background: isSociety ? 'rgba(56, 189, 248, 0.22)' : 'rgba(168, 85, 247, 0.25)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: isSociety ? '#38bdf8' : '#c084fc',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}>
                              {isSociety ? <Users size={14} /> : ticketBuyers[0].name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              {isSociety && (
                                <span style={{
                                  display: 'inline-block',
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  color: '#38bdf8',
                                  background: 'rgba(56, 189, 248, 0.14)',
                                  padding: '1px 7px',
                                  borderRadius: 999,
                                  marginBottom: 3,
                                }}>
                                  En Sociedad ({ticketBuyers.length})
                                </span>
                              )}
                              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>
                                {ticketBuyers.map(b => b.name).join(', ')}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </td>

                    {/* Acción */}
                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      {isAvailable && singleWaUrl ? (
                        <a
                          href={singleWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp"
                          style={{ padding: '5px 12px', fontSize: '0.78rem', borderRadius: 8 }}
                        >
                          <MessageSquare size={13} />
                          Pedir #{ticket.number}
                        </a>
                      ) : (
                        <button
                          onClick={() => setSelectedTicketDetail(ticket)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '0.76rem', borderRadius: 8 }}
                        >
                          Ver Detalle
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ===================== MODAL DE DETALLE DE BOLETO ===================== */}
      {selectedTicketDetail && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.78)',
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
            padding: '26px',
            background: '#111726',
            border: '1.5px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
            position: 'relative',
            borderRadius: 18,
            textAlign: 'center',
          }}>
            <button
              onClick={() => setSelectedTicketDetail(null)}
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              <X size={20} />
            </button>

            <div style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: selectedTicketDetail.status === 'available' 
                ? 'linear-gradient(135deg, #10b981, #059669)'
                : 'linear-gradient(135deg, #a855f7, #7c3aed)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              fontFamily: 'var(--font-heading)',
              fontSize: '1.8rem',
              fontWeight: 900,
              color: '#ffffff',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            }}>
              #{selectedTicketDetail.number}
            </div>

            <h3 style={{ fontSize: '1.3rem', color: '#ffffff', marginBottom: 4 }}>
              Boleto #{selectedTicketDetail.number}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20 }}>
              {raffle.title}
            </p>

            <div style={{
              background: 'rgba(255, 255, 255, 0.04)',
              borderRadius: 12,
              padding: '16px',
              marginBottom: 20,
              textAlign: 'left',
              border: '1px solid var(--border-color)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Estado:</span>
                <span style={{
                  fontWeight: 700,
                  color: selectedTicketDetail.status === 'available' 
                    ? '#34d399' 
                    : selectedTicketDetail.status === 'paid' 
                    ? '#c084fc' 
                    : '#fb923c'
                }}>
                  {selectedTicketDetail.status === 'available' ? '🟢 Disponible' : selectedTicketDetail.status === 'paid' ? '🟣 Comprado y Pagado' : '🟠 Apartado'}
                </span>
              </div>

              {(() => {
                const detailBuyers = getTicketBuyers(selectedTicketDetail);
                if (detailBuyers.length <= 1) {
                  return (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.88rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Comprador Asignado:</span>
                      <span style={{ fontWeight: 700, color: '#ffffff' }}>
                        {detailBuyers[0]?.name || 'Sin asignar'}
                      </span>
                    </div>
                  );
                }
                return (
                  <div style={{ marginBottom: 10, fontSize: '0.88rem' }}>
                    <span style={{ color: '#38bdf8', fontWeight: 700, display: 'block', marginBottom: 6 }}>
                      Compradores en Sociedad ({detailBuyers.length}):
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingLeft: 6 }}>
                      {detailBuyers.map((b, idx) => (
                        <span key={idx} style={{ fontWeight: 700, color: '#ffffff' }}>
                          • {b.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Precio del Boleto:</span>
                <span style={{ fontWeight: 800, color: '#10b981' }}>
                  ${parseFloat(raffle.ticket_price).toFixed(2)}
                </span>
              </div>
            </div>

            {selectedTicketDetail.status === 'available' && cleanAdminPhone ? (
              <a
                href={`https://api.whatsapp.com/send?phone=${cleanAdminPhone}&text=${encodeURIComponent(`Hola, me interesa comprar el número #${selectedTicketDetail.number} de la rifa "${raffle.title}".`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                style={{ width: '100%', padding: '12px', borderRadius: 10, fontSize: '0.92rem' }}
              >
                <MessageSquare size={17} />
                Comprar este número por WhatsApp
              </a>
            ) : (
              <button
                onClick={() => setSelectedTicketDetail(null)}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '10px' }}
              >
                Cerrar
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
