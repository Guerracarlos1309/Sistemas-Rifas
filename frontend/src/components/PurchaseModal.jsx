import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { X, MessageSquare, CheckCircle, ShieldCheck, User, Phone, Mail, FileText, Loader2, ExternalLink } from 'lucide-react';
import { api } from '../services/api';

export const PurchaseModal = ({
  isOpen,
  onClose,
  raffle,
  selectedNumbers = [],
  onReservationSuccess,
}) => {
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);

  if (!isOpen || !raffle) return null;

  const total = (selectedNumbers.length * parseFloat(raffle.ticket_price || 0)).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!buyerName.trim()) {
      setError('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!buyerPhone.trim()) {
      setError('Por favor ingresa tu número telefónico o WhatsApp.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.reserveTickets(raffle.id, {
        numbers: selectedNumbers,
        buyer_name: buyerName.trim(),
        buyer_phone: buyerPhone.trim(),
        buyer_email: buyerEmail.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      // Disparar confeti de celebración
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // Confetti fallback
      }

      setSuccessData(response);

      // Notificar al componente padre para actualizar estado y tablero
      if (onReservationSuccess) {
        onReservationSuccess(response);
      }

      // Abrir enlace directo de WhatsApp en nueva pestaña de forma instantánea
      if (response.whatsapp && response.whatsapp.directUrl) {
        window.open(response.whatsapp.directUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setError(err.message || 'Error al procesar la reserva. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetModal = () => {
    setSuccessData(null);
    setError(null);
    onClose();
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
      zIndex: 200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: 540,
        background: '#111726',
        borderRadius: 20,
        border: '1.5px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
        overflow: 'hidden',
        animation: 'fadeIn 0.25s ease-out',
      }}>
        
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.02)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #25d366, #1eb857)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <MessageSquare size={18} color="#fff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', margin: 0 }}>
                {successData ? '¡Reserva Completada!' : 'Finalizar Apartado de Boletos'}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                {successData ? 'Notificación enviada al organizador' : raffle.title}
              </p>
            </div>
          </div>

          <button
            onClick={handleResetModal}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 6,
              borderRadius: 6,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div style={{ padding: '24px' }}>

          {/* Estado de Éxito */}
          {successData ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '2px solid #10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                <CheckCircle size={36} color="#10b981" />
              </div>

              <h4 style={{ fontSize: '1.3rem', color: '#fff', marginBottom: 8 }}>
                ¡Tus números fueron apartados con éxito!
              </h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20 }}>
                Hemos generado tu mensaje de confirmación para el WhatsApp del administrador.
              </p>

              {/* Detalle de números apartados */}
              <div style={{
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid var(--border-color)',
                borderRadius: 12,
                padding: '16px',
                textAlign: 'left',
                marginBottom: 24,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Números Reservados:</span>
                  <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                    {selectedNumbers.map(n => `#${n}`).join(', ')}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total a Pagar:</span>
                  <span style={{ color: '#10b981', fontWeight: 800, fontSize: '1.1rem' }}>
                    ${total}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>A nombre de:</span>
                  <span style={{ color: '#fff' }}>{buyerName}</span>
                </div>
              </div>

              {/* Botón para abrir WhatsApp de nuevo si el navegador bloqueó la ventana emergente */}
              {successData.whatsapp && (
                <a
                  href={successData.whatsapp.directUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ width: '100%', padding: '14px', fontSize: '1rem', marginBottom: 12 }}
                >
                  <MessageSquare size={20} />
                  <span>Abrir Chat de WhatsApp</span>
                  <ExternalLink size={16} />
                </a>
              )}

              <button
                type="button"
                onClick={handleResetModal}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '10px' }}
              >
                Cerrar y Regresar a la Rifa
              </button>
            </div>
          ) : (
            /* Formulario de Compra */
            <form onSubmit={handleSubmit}>
              
              {/* Resumen de Selección */}
              <div style={{
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: 12,
                padding: '12px 16px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#fbbf24', display: 'block', fontWeight: 600 }}>
                    NÚMEROS A RESERVAR ({selectedNumbers.length})
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                    {selectedNumbers.map(n => (
                      <span key={n} style={{ background: '#f59e0b', color: '#000', fontWeight: 800, fontSize: '0.8rem', padding: '1px 6px', borderRadius: 4 }}>
                        #{n}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Monto Total</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981' }}>${total}</span>
                </div>
              </div>

              {error && (
                <div style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#f87171',
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: '0.85rem',
                  marginBottom: 16,
                }}>
                  {error}
                </div>
              )}

              {/* Input: Nombre Completo */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Nombre y Apellido *
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 10,
                      padding: '10px 12px 10px 38px',
                      color: '#fff',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Input: Teléfono / WhatsApp */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Teléfono / WhatsApp * (Con código de país si aplica)
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="tel"
                    required
                    placeholder="Ej. +57 300 123 4567"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 10,
                      padding: '10px 12px 10px 38px',
                      color: '#fff',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Input: Correo Electrónico (Opcional) */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Correo Electrónico (Opcional)
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    placeholder="ejemplo@correo.com"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 10,
                      padding: '10px 12px 10px 38px',
                      color: '#fff',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Input: Notas o Comentarios */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Nota o Método de Pago preferido (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ej. Pago por transferencia bancaria / Nequi / Zelle"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 10,
                    padding: '10px 12px',
                    color: '#fff',
                    fontSize: '0.88rem',
                    outline: 'none',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div style={{
                background: 'rgba(37, 211, 102, 0.08)',
                border: '1px solid rgba(37, 211, 102, 0.25)',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: '0.78rem',
                color: '#86efac',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <ShieldCheck size={18} color="#25d366" style={{ flexShrink: 0 }} />
                <span>Al confirmar, se abrirá WhatsApp con el mensaje pre-cargado con el organizador para validar tu pago y asegurar tu número.</span>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '12px' }}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-whatsapp"
                  style={{ flex: 2, padding: '12px', fontSize: '0.95rem' }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Procesando...</span>
                    </>
                  ) : (
                    <>
                      <MessageSquare size={18} />
                      <span>Confirmar y Enviar a WhatsApp</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
