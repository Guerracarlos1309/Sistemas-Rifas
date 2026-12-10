import React, { useState } from 'react';
import { User, Phone, Plus, Trash2, Users, BookUser } from 'lucide-react';

/**
 * Editor reutilizable de uno o varios compradores ("en sociedad") con selector de personas guardadas.
 */
export const AdminBuyerListEditor = ({
  buyers = [],
  onChange,
  customers = [],
  required = true,
  disabled = false,
  totalAmount = null,
}) => {
  const [openDropdownIndex, setOpenDropdownIndex] = useState(null);

  const handleBuyerChange = (index, field, value) => {
    const updated = buyers.map((b, i) => (i === index ? { ...b, [field]: value } : b));
    onChange(updated);
  };

  const handleSelectCustomer = (index, customer) => {
    const updated = buyers.map((b, i) =>
      i === index
        ? { ...b, name: customer.full_name, phone: customer.phone || '' }
        : b
    );
    onChange(updated);
    setOpenDropdownIndex(null);
  };

  const handleAddPartner = () => {
    onChange([...buyers, { name: '', phone: '' }]);
  };

  const handleRemovePartner = (index) => {
    if (buyers.length <= 1) return;
    setOpenDropdownIndex(null);
    onChange(buyers.filter((_, i) => i !== index));
  };

  const isSociety = buyers.length > 1;
  const perPersonShare =
    isSociety && totalAmount !== null && !Number.isNaN(Number(totalAmount)) && Number(totalAmount) > 0
      ? (Number(totalAmount) / buyers.length).toFixed(2)
      : null;

  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 8,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {isSociety ? `Compradores en Sociedad (${buyers.length})` : 'Persona Compradora'}
            {required && <span style={{ color: '#ef4444' }}> *</span>}
          </label>
          {isSociety && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.72rem',
                fontWeight: 700,
                background: 'rgba(56, 189, 248, 0.16)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                borderRadius: 999,
                padding: '2px 8px',
              }}
            >
              <Users size={11} /> En Sociedad
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddPartner}
          disabled={disabled}
          className="btn btn-secondary"
          style={{
            padding: '5px 10px',
            fontSize: '0.76rem',
            color: '#34d399',
            borderColor: 'rgba(16, 185, 129, 0.4)',
            background: 'rgba(16, 185, 129, 0.1)',
          }}
        >
          <Plus size={13} /> Agregar socio / persona
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {buyers.map((buyer, idx) => {
          const queryText = (buyer.name || '').trim().toLowerCase();
          const matchingCustomers = customers
            .filter((c) => {
              if (!queryText) return true;
              return (
                c.full_name.toLowerCase().includes(queryText) ||
                (c.phone && c.phone.toLowerCase().includes(queryText))
              );
            })
            .slice(0, 8);

          const isDropdownOpen = openDropdownIndex === idx && customers.length > 0;

          return (
            <div
              key={idx}
              style={{
                background: isSociety ? 'rgba(56, 189, 248, 0.05)' : 'rgba(255, 255, 255, 0.03)',
                border: isSociety ? '1px solid rgba(56, 189, 248, 0.22)' : '1px solid var(--border-color)',
                borderRadius: 12,
                padding: '10px 12px',
                position: 'relative',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  gap: 8,
                }}
              >
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isSociety ? '#38bdf8' : 'var(--text-muted)' }}>
                  {isSociety ? `Socio #${idx + 1}` : 'Datos del comprador'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {customers.length > 0 && (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => setOpenDropdownIndex(isDropdownOpen ? null : idx)}
                      style={{
                        background: isDropdownOpen ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        color: '#38bdf8',
                        borderRadius: 6,
                        padding: '3px 8px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                      title="Elegir una persona ya guardada"
                    >
                      <BookUser size={12} /> {isDropdownOpen ? 'Ocultar lista' : 'Elegir guardado'}
                    </button>
                  )}

                  {isSociety && (
                    <button
                      type="button"
                      onClick={() => handleRemovePartner(idx)}
                      disabled={disabled}
                      title="Quitar este socio"
                      style={{
                        background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#f87171',
                        borderRadius: 6,
                        padding: '3px 7px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Trash2 size={12} /> Quitar
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 8 }}>
                <div style={{ position: 'relative' }}>
                  <User
                    size={15}
                    color="var(--text-dim)"
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    required={required}
                    disabled={disabled}
                    placeholder={isSociety ? `Nombre socio #${idx + 1}` : 'Ej: Carlos Gómez'}
                    value={buyer.name}
                    onFocus={() => {
                      if (customers.length > 0) setOpenDropdownIndex(idx);
                    }}
                    onChange={(e) => {
                      handleBuyerChange(idx, 'name', e.target.value);
                      if (customers.length > 0 && openDropdownIndex !== idx) {
                        setOpenDropdownIndex(idx);
                      }
                    }}
                    style={{
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 9,
                      padding: '9px 10px 9px 32px',
                      color: '#ffffff',
                      fontSize: '0.88rem',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ position: 'relative' }}>
                  <Phone
                    size={15}
                    color="var(--text-dim)"
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    placeholder="Tel / WhatsApp (opc.)"
                    value={buyer.phone || ''}
                    onChange={(e) => handleBuyerChange(idx, 'phone', e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 9,
                      padding: '9px 10px 9px 32px',
                      color: '#ffffff',
                      fontSize: '0.88rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Sugerencias del directorio de personas guardadas */}
              {isDropdownOpen && matchingCustomers.length > 0 && (
                <div
                  style={{
                    marginTop: 8,
                    background: '#0d1322',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    borderRadius: 10,
                    maxHeight: 165,
                    overflowY: 'auto',
                    padding: 4,
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.7rem',
                      color: '#94a3b8',
                      padding: '4px 8px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>Personas guardadas (clic para autocompletar):</span>
                    <button
                      type="button"
                      onClick={() => setOpenDropdownIndex(null)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                      }}
                    >
                      Cerrar
                    </button>
                  </div>
                  {matchingCustomers.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCustomer(idx, c)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        borderRadius: 7,
                        padding: '6px 8px',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.82rem',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(56, 189, 248, 0.14)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span style={{ fontWeight: 600 }}>{c.full_name}</span>
                      <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
                        {c.phone || 'Sin teléfono'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.73rem', color: 'var(--text-dim)' }}>
          {isSociety
            ? 'Todos los socios aparecerán vinculados al mismo número en el tablero.'
            : 'Puedes elegir una persona guardada o escribir una nueva (se guardará automáticamente).'}
        </span>
        {perPersonShare && (
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24' }}>
            ≈ ${perPersonShare} por socio
          </span>
        )}
      </div>
    </div>
  );
};
