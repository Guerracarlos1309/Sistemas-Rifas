import React, { useState, useMemo } from 'react';
import {
  X,
  BookUser,
  UserPlus,
  Search,
  User,
  Phone,
  Edit3,
  Trash2,
  Check,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';
import { ConfirmModal } from './ConfirmModal';

/**
 * Directorio interno de personas / compradores frecuentes para uso exclusivo del administrador.
 */
export const AdminCustomersModal = ({
  isOpen,
  onClose,
  customers = [],
  onCustomersUpdated,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingCustomer, setDeletingCustomer] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const filteredCustomers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(term) ||
        (c.phone && c.phone.toLowerCase().includes(term))
    );
  }, [customers, searchTerm]);

  if (!isOpen) return null;

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(null);

    if (!newName.trim()) {
      setError('El nombre completo es obligatorio.');
      return;
    }

    setSavingNew(true);
    try {
      const res = await api.createCustomer({
        full_name: newName.trim(),
        phone: newPhone.trim() || null,
      });
      setNewName('');
      setNewPhone('');
      showNotice(res.message || 'Persona guardada.');
      if (onCustomersUpdated) await onCustomersUpdated();
    } catch (err) {
      setError(err.message || 'No se pudo guardar la persona.');
    } finally {
      setSavingNew(false);
    }
  };

  const startEdit = (customer) => {
    setError(null);
    setEditingId(customer.id);
    setEditName(customer.full_name || '');
    setEditPhone(customer.phone || '');
  };

  const handleSaveEdit = async (id) => {
    setError(null);
    if (!editName.trim()) {
      setError('El nombre completo no puede quedar vacío.');
      return;
    }

    setSavingEdit(true);
    try {
      await api.updateCustomer(id, {
        full_name: editName.trim(),
        phone: editPhone.trim() || null,
      });
      setEditingId(null);
      showNotice('Datos actualizados.');
      if (onCustomersUpdated) await onCustomersUpdated();
    } catch (err) {
      setError(err.message || 'No se pudo actualizar la persona.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCustomer) return;
    setDeleteError(null);
    setDeleteLoading(true);
    try {
      await api.deleteCustomer(deletingCustomer.id);
      setDeletingCustomer(null);
      showNotice('Persona eliminada del directorio.');
      if (onCustomersUpdated) await onCustomersUpdated();
    } catch (err) {
      setDeleteError(err.message || 'No se pudo eliminar la persona.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 265,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="glass-panel"
        style={{
          maxWidth: 760,
          width: '100%',
          maxHeight: '90vh',
          background: '#111726',
          border: '1.5px solid rgba(16, 185, 129, 0.35)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.88)',
          borderRadius: 20,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BookUser size={22} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', color: '#fff', margin: 0 }}>
                Directorio de Personas ({customers.length})
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Guarda clientes frecuentes con su teléfono para seleccionarlos rápido en cualquier rifa (uso interno).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Add Form */}
        <form
          onSubmit={handleCreate}
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border-color)',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <UserPlus size={15} /> Registrar Nueva Persona
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1.3 1 200px' }}>
              <User size={15} color="var(--text-dim)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Nombre completo *"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={savingNew}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 9,
                  padding: '9px 10px 9px 32px',
                  color: '#fff',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ position: 'relative', flex: '1 1 160px' }}>
              <Phone size={15} color="var(--text-dim)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Teléfono / WhatsApp"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                disabled={savingNew}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 9,
                  padding: '9px 10px 9px 32px',
                  color: '#fff',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={savingNew}
              className="btn btn-primary"
              style={{ padding: '9px 16px', fontSize: '0.86rem' }}
            >
              {savingNew ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
              Guardar
            </button>
          </div>

          {error && (
            <div
              style={{
                marginTop: 10,
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              style={{
                marginTop: 10,
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid #10b981',
                color: '#86efac',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 size={15} color="#10b981" style={{ flexShrink: 0 }} />
              <span>{notice}</span>
            </div>
          )}
        </form>

        {/* Search + List */}
        <div style={{ padding: '14px 24px 6px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} color="var(--text-dim)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Buscar por nombre o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: 9,
                padding: '8px 12px 8px 34px',
                color: '#fff',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 24px 20px' }}>
          {filteredCustomers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {customers.length === 0
                ? 'Aún no hay personas registradas. Agrega una arriba o asigna un número y se guardará automáticamente.'
                : 'No se encontraron personas con esa búsqueda.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredCustomers.map((customer) => {
                const isEditing = editingId === customer.id;
                const cleanPhone = customer.phone ? String(customer.phone).replace(/\D/g, '') : '';

                return (
                  <div
                    key={customer.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 12,
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 10,
                    }}
                  >
                    {isEditing ? (
                      <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Nombre completo *"
                          style={{
                            flex: '1.2 1 160px',
                            background: 'rgba(255, 255, 255, 0.07)',
                            border: '1px solid rgba(56, 189, 248, 0.4)',
                            borderRadius: 8,
                            padding: '6px 10px',
                            color: '#fff',
                            fontSize: '0.86rem',
                            outline: 'none',
                          }}
                        />
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="Teléfono"
                          style={{
                            flex: '1 1 130px',
                            background: 'rgba(255, 255, 255, 0.07)',
                            border: '1px solid rgba(56, 189, 248, 0.4)',
                            borderRadius: 8,
                            padding: '6px 10px',
                            color: '#fff',
                            fontSize: '0.86rem',
                            outline: 'none',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(customer.id)}
                          disabled={savingEdit}
                          className="btn btn-primary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                        >
                          <Check size={14} /> Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          disabled={savingEdit}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: '50%',
                              background: 'rgba(16, 185, 129, 0.18)',
                              color: '#34d399',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.85rem',
                              flexShrink: 0,
                            }}
                          >
                            {customer.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.92rem' }}>
                              {customer.full_name}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                              {customer.phone || 'Sin teléfono registrado'}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {cleanPhone && (
                            <a
                              href={`https://api.whatsapp.com/send?phone=${cleanPhone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-whatsapp"
                              style={{ padding: '5px 10px', fontSize: '0.74rem', borderRadius: 7 }}
                              title="Abrir chat en WhatsApp"
                            >
                              <MessageSquare size={13} /> WhatsApp
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => startEdit(customer)}
                            className="btn btn-secondary"
                            style={{ padding: '5px 9px', fontSize: '0.75rem', color: '#38bdf8' }}
                            title="Editar persona"
                          >
                            <Edit3 size={13} /> Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setDeletingCustomer(customer);
                            }}
                            className="btn btn-danger"
                            style={{ padding: '5px 8px', fontSize: '0.75rem' }}
                            title="Eliminar persona del directorio"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.02)',
            fontSize: '0.76rem',
            color: 'var(--text-dim)',
          }}
        >
          <span>Las personas nuevas asignadas a boletos también se guardan automáticamente aquí.</span>
          <button type="button" onClick={onClose} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
            Cerrar
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deletingCustomer)}
        onClose={() => !deleteLoading && setDeletingCustomer(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        error={deleteError}
        variant="danger"
        title="¿Eliminar persona del directorio?"
        description={
          <>
            Se eliminará a <strong>{deletingCustomer?.full_name}</strong> de la lista de clientes frecuentes. Los boletos ya asignados conservarán su registro histórico.
          </>
        }
        confirmText="Sí, Eliminar"
        loadingText="Eliminando..."
      />
    </div>
  );
};
