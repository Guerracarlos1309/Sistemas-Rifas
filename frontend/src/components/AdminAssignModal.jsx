import React, { useState, useEffect } from 'react';
import { 
  X, 
  UserCheck, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Hash
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { AdminBuyerListEditor } from './AdminBuyerListEditor';

export const AdminAssignModal = ({
  isOpen,
  onClose,
  raffle,
  initialNumbers = [],
  customers = [],
  onSuccess,
}) => {
  const [numbersInput, setNumbersInput] = useState('');
  const [buyers, setBuyers] = useState([{ name: '', phone: '' }]);
  const [status, setStatus] = useState('paid'); // 'paid' | 'reserved'
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialNumbers && initialNumbers.length > 0) {
      setNumbersInput(initialNumbers.join(', '));
    } else {
      setNumbersInput('');
    }
    setBuyers([{ name: '', phone: '' }]);
    setStatus('paid');
    setNotes('');
    setError(null);
  }, [initialNumbers, isOpen]);

  if (!isOpen || !raffle) return null;

  // Extraer array de números limpios
  const parsedNumbers = numbersInput
    .split(',')
    .map(n => n.trim())
    .filter(n => n.length > 0);

  const totalPrice = (parsedNumbers.length * parseFloat(raffle.ticket_price || 0)).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (parsedNumbers.length === 0) {
      setError('Debes ingresar al menos un número de boleto.');
      return;
    }

    const hasEmptyName = buyers.some(b => !b.name || !b.name.trim());
    if (hasEmptyName) {
      setError(
        buyers.length > 1
          ? 'Completa el nombre de cada socio o elimina las filas vacías.'
          : 'El nombre del comprador es obligatorio.'
      );
      return;
    }

    const cleanBuyers = buyers.map(b => ({
      name: b.name.trim(),
      phone: b.phone ? b.phone.trim() : '',
    }));

    const summaryName = cleanBuyers.map(b => b.name).join(', ');
    const primaryPhone = cleanBuyers.find(b => b.phone)?.phone || undefined;

    setLoading(true);
    try {
      await api.assignTickets(raffle.id, {
        numbers: parsedNumbers,
        buyers: cleanBuyers,
        buyer_name: summaryName,
        buyer_phone: primaryPhone,
        status,
        notes: notes.trim() || undefined,
      });

      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // Confetti fallback
      }

      if (onSuccess) {
        onSuccess({
          numbers: parsedNumbers,
          buyer_name: cleanBuyers.length > 1 ? `${summaryName} (en sociedad)` : summaryName,
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Error al registrar la asignación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.78)',
      backdropFilter: 'blur(8px)',
      zIndex: 260,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
    }}>
      <div className="glass-panel" style={{
        maxWidth: 520,
        width: '100%',
        padding: '28px',
        background: '#111726',
        border: '1.5px solid rgba(16, 185, 129, 0.4)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.85), 0 0 30px rgba(16, 185, 129, 0.2)',
        position: 'relative',
        borderRadius: 20,
        maxHeight: '90vh',
        overflowY: 'auto',
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 16px rgba(16, 185, 129, 0.35)',
            flexShrink: 0,
          }}>
            <UserCheck size={26} color="#ffffff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', color: '#ffffff', margin: 0 }}>
              Registrar Compra de Números
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
              Asigna números comprados a una persona para que aparezca en el sistema público.
            </p>
          </div>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid #ef4444',
            color: '#fca5a5',
            padding: '12px 14px',
            borderRadius: 10,
            fontSize: '0.85rem',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            <AlertCircle size={18} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Numbers input */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
              Número(s) a Asignar <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Hash size={17} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                type="text"
                placeholder="Ejemplo: 07, 23, 45 (separados por coma)"
                value={numbersInput}
                onChange={(e) => setNumbersInput(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '10px 12px 10px 38px',
                  color: '#ffffff',
                  fontSize: '0.92rem',
                  outline: 'none',
                  fontFamily: 'monospace',
                }}
              />
            </div>
            {parsedNumbers.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>
                  Total: <strong style={{ color: '#10b981' }}>{parsedNumbers.length}</strong> {parsedNumbers.length === 1 ? 'número' : 'números'}
                </span>
                <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                  Valor total: ${totalPrice}
                </span>
              </div>
            )}
          </div>

          {/* Compradores (Individual o En Sociedad) */}
          <AdminBuyerListEditor
            buyers={buyers}
            onChange={setBuyers}
            customers={customers}
            required={true}
            disabled={loading}
            totalAmount={parsedNumbers.length > 0 ? totalPrice : null}
          />

          {/* Status selection */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
              Estado del Pago
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 10,
                cursor: 'pointer',
                background: status === 'paid' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: status === 'paid' ? '1.5px solid #a855f7' : '1px solid var(--border-color)',
              }}>
                <input
                  type="radio"
                  name="status"
                  value="paid"
                  checked={status === 'paid'}
                  onChange={() => setStatus('paid')}
                  style={{ accentColor: '#a855f7' }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: status === 'paid' ? '#c084fc' : '#ffffff' }}>
                    Pagado
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Boleto liquidado</div>
                </div>
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 10,
                cursor: 'pointer',
                background: status === 'reserved' ? 'rgba(249, 115, 22, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: status === 'reserved' ? '1.5px solid #f97316' : '1px solid var(--border-color)',
              }}>
                <input
                  type="radio"
                  name="status"
                  value="reserved"
                  checked={status === 'reserved'}
                  onChange={() => setStatus('reserved')}
                  style={{ accentColor: '#f97316' }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: status === 'reserved' ? '#fb923c' : '#ffffff' }}>
                    Apartado / Reservado
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Pago pendiente</div>
                </div>
              </label>
            </div>
          </div>

          {/* Notes */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
              Notas / Referencia de Pago (Opcional)
            </label>
            <div style={{ position: 'relative' }}>
              <FileText size={17} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                type="text"
                placeholder="Ej: Pago en efectivo / Transferencia #8839"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '10px 12px 10px 38px',
                  color: '#ffffff',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '12px' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ flex: 1.5, padding: '12px' }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Guardando...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} /> Guardar y Asignar
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
