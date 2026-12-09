import React from 'react';
import { Award, DollarSign, Calendar, CheckCircle2, AlertCircle, Lock, MessageSquare } from 'lucide-react';

export const RaffleHero = ({ raffle, tickets = [] }) => {
  if (!raffle) return null;

  const total = tickets.length || raffle.total_numbers || 100;
  const available = tickets.filter(t => t.status === 'available').length;
  const reserved = tickets.filter(t => t.status === 'reserved').length;
  const paid = tickets.filter(t => t.status === 'paid').length;
  const blocked = tickets.filter(t => t.status === 'blocked').length;

  const soldOrReserved = paid + reserved;
  const percentTaken = total > 0 ? Math.round((soldOrReserved / total) * 100) : 0;

  const formattedDate = raffle.draw_date 
    ? new Date(raffle.draw_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Próximamente';

  return (
    <div className="glass-panel" style={{ padding: '28px', marginBottom: '28px', overflow: 'hidden', position: 'relative' }}>
      
      {/* Decorative gradient blur background */}
      <div style={{
        position: 'absolute',
        top: -40,
        right: -40,
        width: 250,
        height: 250,
        background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28, alignItems: 'center' }}>
        
        {/* Left: Info & Description */}
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', padding: '4px 12px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 700, marginBottom: 12 }}>
            <Award size={15} />
            PREMIO MAYOR: {raffle.prize}
          </div>

          <h1 style={{ fontSize: '2.1rem', lineHeight: 1.2, marginBottom: 12, color: '#ffffff' }}>
            {raffle.title}
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', marginBottom: 20, maxWidth: 560 }}>
            {raffle.description || 'Selecciona tus números favoritos en el tablero interactivo. Al reservar, se te redirigirá automáticamente a WhatsApp con el organizador para coordinar el pago.'}
          </p>

          {/* Key Metric Badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
            <div style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 12, 
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 10
            }}>
              <DollarSign size={20} color="#10b981" />
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Valor Boleto</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>${parseFloat(raffle.ticket_price).toFixed(2)}</span>
              </div>
            </div>

            <div style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 12, 
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 10
            }}>
              <Calendar size={18} color="#38bdf8" />
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Fecha Sorteo</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>{formattedDate}</span>
              </div>
            </div>

            <div style={{ 
              background: 'rgba(37, 211, 102, 0.1)', 
              border: '1px solid rgba(37, 211, 102, 0.3)', 
              borderRadius: 12, 
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 10
            }}>
              <MessageSquare size={18} color="#25d366" />
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>WhatsApp Admin</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#25d366' }}>+{raffle.admin_whatsapp}</span>
              </div>
            </div>
          </div>

          {/* Quick How-To steps */}
          <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
            <div><strong style={{ color: '#10b981' }}>1.</strong> Elige tus números</div>
            <div><strong style={{ color: '#10b981' }}>2.</strong> Ingresa tus datos</div>
            <div><strong style={{ color: '#25d366' }}>3.</strong> Confirma por WhatsApp</div>
          </div>
        </div>

        {/* Right: Image Preview & Progress Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {raffle.image_url && (
            <div style={{ 
              borderRadius: 16, 
              overflow: 'hidden', 
              maxHeight: 180, 
              position: 'relative',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              border: '1px solid var(--border-color)'
            }}>
              <img 
                src={raffle.image_url} 
                alt={raffle.prize}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '8px 14px',
                background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#fff'
              }}>
                Premio Oficial: {raffle.prize}
              </div>
            </div>
          )}

          {/* Progress & Live Counters */}
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: 14, border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Progreso de la Rifa</span>
              <span style={{ fontWeight: 700, color: '#10b981' }}>{percentTaken}% Apartado</span>
            </div>

            {/* Progress Bar */}
            <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 999, overflow: 'hidden', marginBottom: 14 }}>
              <div style={{ 
                height: '100%', 
                width: `${percentTaken}%`, 
                background: 'linear-gradient(90deg, #10b981, #f59e0b)',
                borderRadius: 999,
                transition: 'width 0.4s ease'
              }} />
            </div>

            {/* Legend Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center' }}>
              <div style={{ padding: '6px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10b981', display: 'block' }}>{available}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Libres</span>
              </div>
              <div style={{ padding: '6px', background: 'rgba(249, 115, 22, 0.1)', borderRadius: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f97316', display: 'block' }}>{reserved}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reservados</span>
              </div>
              <div style={{ padding: '6px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#a78bfa', display: 'block' }}>{paid}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Pagados</span>
              </div>
              <div style={{ padding: '6px', background: 'rgba(100, 116, 139, 0.1)', borderRadius: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#94a3b8', display: 'block' }}>{blocked}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Bloqueados</span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
