import React from 'react';
import { ShoppingBag, X, MessageSquare, ArrowRight } from 'lucide-react';

export const SelectionBar = ({
  selectedNumbers = [],
  ticketPrice = 0,
  onClear,
  onProceed,
}) => {
  if (selectedNumbers.length === 0) return null;

  const total = (selectedNumbers.length * parseFloat(ticketPrice || 0)).toFixed(2);

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 'calc(100% - 32px)',
      maxWidth: 880,
      zIndex: 90,
      animation: 'fadeIn 0.25s ease-out',
    }}>
      <div className="glass-panel" style={{
        background: 'rgba(17, 24, 39, 0.94)',
        backdropFilter: 'blur(20px)',
        border: '1.5px solid rgba(16, 185, 129, 0.4)',
        boxShadow: '0 12px 35px rgba(0, 0, 0, 0.7), 0 0 20px rgba(16, 185, 129, 0.2)',
        padding: '14px 20px',
        borderRadius: 18,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 14,
      }}>
        
        {/* Left: Selected numbers & chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)',
          }}>
            <ShoppingBag size={20} color="#ffffff" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 800, fontSize: '1rem', color: '#ffffff' }}>
                {selectedNumbers.length} {selectedNumbers.length === 1 ? 'Boleto' : 'Boletos'}
              </span>
              <button
                onClick={onClear}
                title="Limpiar selección"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.75rem',
                  padding: '2px 6px',
                  borderRadius: 4,
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <X size={13} /> Limpiar
              </button>
            </div>

            {/* List of chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4, maxHeight: 40, overflowY: 'auto' }}>
              {selectedNumbers.map(n => (
                <span
                  key={n}
                  style={{
                    background: 'rgba(245, 158, 11, 0.2)',
                    border: '1px solid #f59e0b',
                    color: '#fbbf24',
                    borderRadius: 6,
                    padding: '2px 8px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  #{n}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Price & WhatsApp Action button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total a Pagar</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#10b981', fontFamily: 'var(--font-heading)' }}>
              ${total}
            </span>
          </div>

          <button
            onClick={onProceed}
            className="btn btn-whatsapp"
            style={{
              padding: '12px 22px',
              fontSize: '0.95rem',
              fontWeight: 700,
              borderRadius: 12,
            }}
          >
            <MessageSquare size={18} />
            <span>Apartar con WhatsApp</span>
            <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};
