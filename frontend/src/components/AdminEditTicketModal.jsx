import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  RotateCcw
} from 'lucide-react';
import { api } from '../services/api';
import { getTicketBuyers } from '../utils/ticketBuyers';
import { AdminBuyerListEditor } from './AdminBuyerListEditor';
import { ConfirmModal } from './ConfirmModal';

export const AdminEditTicketModal = ({
  isOpen,
  onClose,
  raffleId,
  ticket,
  customers = [],
  onSuccess,
}) => {
  const [buyers, setBuyers] = useState([{ name: '', phone: '' }]);
  const [status, setStatus] = useState('available');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isReleaseConfirmOpen, setIsReleaseConfirmOpen] = useState(false);
  const [releaseError, setReleaseError] = useState(null);

  useEffect(() => {
    if (ticket) {
      const existingBuyers = getTicketBuyers(ticket);
      setBuyers(existingBuyers.length > 0 ? existingBuyers : [{ name: '', phone: '' }]);
      setStatus(ticket.status || 'available');
      setNotes(ticket.notes || '');
      setError(null);
      setIsReleaseConfirmOpen(false);
      setReleaseError(null);
    }
  }, [ticket, isOpen]);

  if (!isOpen || !ticket) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (status === 'paid' || status === 'reserved') {
      const hasEmptyName = buyers.some(b => !b.name || !b.name.trim());
      if (hasEmptyName) {
        setError(
          buyers.length > 1
            ? 'Completa el nombre de cada socio o elimina las filas vacías.'
            : 'Ingresa el nombre del comprador para este estado.'
        );
        return;
      }
    }

    const cleanBuyers = status === 'available'
      ? []
      : buyers
          .map(b => ({ name: (b.name || '').trim(), phone: (b.phone || '').trim() }))
          .filter(b => b.name.length > 0);

    const summaryName = cleanBuyers.length > 0 ? cleanBuyers.map(b => b.name).join(', ') : null;
    const primaryPhone = cleanBuyers.find(b => b.phone)?.phone || null;

    setLoading(true);

    try {
      await api.updateTicketStatus(raffleId, ticket.number, status, {
        buyers: cleanBuyers,
        buyer_name: status === 'available' ? null : summaryName,
        buyer_phone: status === 'available' ? null : primaryPhone,
        notes: status === 'available' ? null : (notes.trim() || null),
      });

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Error al actualizar boleto.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRelease = async () => {
    setReleaseError(null);
    setLoading(true);
    try {
      await api.updateTicketStatus(raffleId, ticket.number, 'available');
      setIsReleaseConfirmOpen(false);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setReleaseError(err.message || 'Error al liberar boleto.');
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
      zIndex: 270,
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
        border: '1.5px solid rgba(255, 255, 255, 0.15)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.85)',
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
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            fontWeight: 800,
            color: '#fff',
            fontFamily: 'var(--font-heading)',
          }}>
            #{ticket.number}
          </div>
          <div>
            <h2 style={{ fontSize: '1.3rem', color: '#ffffff', margin: 0 }}>
              Gestionar Boleto #{ticket.number}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
              Modifica los datos del comprador asignado o cambia su estado.
            </p>
          </div>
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
          {/* Status selector */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
              Estado del Boleto
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: '100%',
                background: '#161e31',
                border: '1px solid var(--border-color)',
                borderRadius: 10,
                padding: '10px 14px',
                color: '#ffffff',
                fontSize: '0.92rem',
                outline: 'none',
              }}
            >
              <option value="available">🟢 Disponible (Libre sin asignar)</option>
              <option value="paid">🟣 Pagado (Vendido y liquidado)</option>
              <option value="reserved">🟠 Reservado (Apartado pendiente de pago)</option>
              <option value="blocked">⚪ Bloqueado (Inhabilitado temporalmente)</option>
            </select>
          </div>

          {/* Compradores (Individual o En Sociedad) */}
          {status !== 'available' && (
            <AdminBuyerListEditor
              buyers={buyers}
              onChange={setBuyers}
              customers={customers}
              required={status === 'paid' || status === 'reserved'}
              disabled={loading}
            />
          )}

          {/* Notes */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
              Notas Internas
            </label>
            <div style={{ position: 'relative' }}>
              <FileText size={17} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                type="text"
                placeholder="Ej: Comprobante #1029, efectivo, etc."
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

          {/* Quick Release Button */}
          {ticket.status !== 'available' && (
            <div style={{ marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => {
                  setReleaseError(null);
                  setIsReleaseConfirmOpen(true);
                }}
                disabled={loading}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '9px', fontSize: '0.82rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
              >
                <RotateCcw size={14} /> Liberar este boleto (borrar comprador)
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '11px' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ flex: 1.5, padding: '11px' }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Guardando...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} /> Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={isReleaseConfirmOpen}
        onClose={() => !loading && setIsReleaseConfirmOpen(false)}
        onConfirm={handleQuickRelease}
        loading={loading}
        error={releaseError}
        variant="danger"
        title={`¿Liberar el boleto #${ticket.number}?`}
        description={
          <>
            Esta acción borrará los datos del comprador asignado al boleto <strong>#{ticket.number}</strong> y lo dejará disponible nuevamente.
          </>
        }
        confirmText="Sí, Liberar Boleto"
        loadingText="Liberando..."
      />
    </div>
  );
};
