import React, { useState } from 'react';
import { X, PlusCircle, DollarSign, Award, Calendar, Image as ImageIcon, MessageSquare, Loader2 } from 'lucide-react';
import { api } from '../services/api';

export const CreateRaffleModal = ({ isOpen, onClose, onRaffleCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [prize, setPrize] = useState('');
  const [ticketPrice, setTicketPrice] = useState('10');
  const [totalNumbers, setTotalNumbers] = useState('100');
  const [drawDate, setDrawDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [adminWhatsapp, setAdminWhatsapp] = useState('573001234567');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !prize.trim() || !ticketPrice) {
      setError('Por favor completa el título, premio y precio por boleto.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.createRaffle({
        title: title.trim(),
        description: description.trim(),
        prize: prize.trim(),
        ticket_price: parseFloat(ticketPrice),
        total_numbers: parseInt(totalNumbers, 10),
        draw_date: drawDate ? new Date(drawDate).toISOString() : null,
        image_url: imageUrl.trim() || undefined,
        admin_whatsapp: adminWhatsapp.trim(),
      });

      if (onRaffleCreated) {
        onRaffleCreated(response.data);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Error al crear la rifa.');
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
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 220,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: 580,
        background: '#111726',
        borderRadius: 20,
        border: '1.5px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
        maxHeight: '90vh',
        overflowY: 'auto',
      }}>
        
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <PlusCircle size={20} color="#fff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', margin: 0 }}>Crear Nueva Rifa</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                Genera automáticamente todos los números y opciones
              </p>
            </div>
          </div>

          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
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

          {/* Título de la Rifa */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              Nombre de la Rifa *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Sorteo Especial de Fin de Año"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: 10,
                padding: '10px 14px',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
          </div>

          {/* Premio */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              Premio Principal *
            </label>
            <div style={{ position: 'relative' }}>
              <Award size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                required
                placeholder="Ej. PlayStation 5 Pro con 2 Mandos"
                value={prize}
                onChange={(e) => setPrize(e.target.value)}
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

          {/* Precio y Cantidad de Números */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                Precio por Boleto ($) *
              </label>
              <div style={{ position: 'relative' }}>
                <DollarSign size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="number"
                  step="0.01"
                  min="0.1"
                  required
                  placeholder="10.00"
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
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

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                Total de Números
              </label>
              <select
                value={totalNumbers}
                onChange={(e) => setTotalNumbers(e.target.value)}
                style={{
                  width: '100%',
                  background: '#161e31',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              >
                <option value="100">100 números (del 00 al 99)</option>
                <option value="1000">1000 números (del 000 al 999)</option>
              </select>
            </div>
          </div>

          {/* Fecha de Sorteo y WhatsApp Admin */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                Fecha del Sorteo
              </label>
              <input
                type="date"
                value={drawDate}
                onChange={(e) => setDrawDate(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                WhatsApp del Admin *
              </label>
              <div style={{ position: 'relative' }}>
                <MessageSquare size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="tel"
                  required
                  placeholder="573001234567"
                  value={adminWhatsapp}
                  onChange={(e) => setAdminWhatsapp(e.target.value)}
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
          </div>

          {/* Imagen de Portada */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              URL de Imagen del Premio (Opcional)
            </label>
            <div style={{ position: 'relative' }}>
              <ImageIcon size={16} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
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

          {/* Descripción */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              Descripción o Términos
            </label>
            <textarea
              rows={2}
              placeholder="Detalles sobre el sorteo, condiciones de entrega, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              }}
            />
          </div>

          {/* Botones de Acción */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1, padding: '12px' }}>
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="btn btn-gold" style={{ flex: 2, padding: '12px' }}>
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Creando Rifa...</span>
                </>
              ) : (
                <>
                  <PlusCircle size={18} />
                  <span>Publicar Rifa</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
