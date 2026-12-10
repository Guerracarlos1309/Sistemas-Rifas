import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Unlock, 
  Trash2, 
  RefreshCw, 
  PlusCircle, 
  Search, 
  CheckCircle2, 
  DollarSign, 
  MessageSquare, 
  AlertTriangle,
  Loader2,
  Users,
  UserCheck,
  Edit3,
  X,
  FileText,
  FileDown,
  AlertCircle,
  BookUser
} from 'lucide-react';
import { api } from '../services/api';
import { AdminAssignModal } from './AdminAssignModal';
import { AdminEditTicketModal } from './AdminEditTicketModal';
import { AdminExportModal } from './AdminExportModal';
import { AdminCustomersModal } from './AdminCustomersModal';
import { ConfirmModal } from './ConfirmModal';
import { getTicketBuyers, formatTicketBuyersSummary } from '../utils/ticketBuyers';

export const AdminPanel = ({
  raffles = [],
  selectedRaffle,
  tickets = [],
  onSelectRaffle,
  onRaffleCreated,
  onRaffleDeleted,
  onRefresh,
  onOpenCreateModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [bulkNumbersInput, setBulkNumbersInput] = useState('');
  const [bulkError, setBulkError] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null); // { type: 'reset' | 'delete' | 'release', ticket?: object }
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmError, setConfirmError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  const showFeedback = (text, type = 'success', duration = 3500) => {
    setFeedback({ type, text });
    if (duration > 0) {
      setTimeout(() => {
        setFeedback(prev => (prev?.text === text ? null : prev));
      }, duration);
    }
  };

  // Selección de números en tablero admin
  const [selectedNumbersForAssign, setSelectedNumbersForAssign] = useState([]);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCustomersModalOpen, setIsCustomersModalOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [editingTicket, setEditingTicket] = useState(null);

  const loadCustomers = useCallback(async () => {
    try {
      const list = await api.getCustomers();
      setCustomers(list || []);
    } catch (err) {
      console.error('Error cargando directorio de personas:', err);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  if (!selectedRaffle) {
    return (
      <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center' }}>
        <ShieldCheck size={48} color="#f59e0b" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ color: '#fff', marginBottom: 12 }}>Panel de Administración</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>No hay rifas disponibles para administrar.</p>
        <button onClick={onOpenCreateModal} className="btn btn-gold">
          <PlusCircle size={18} /> Crear Primera Rifa
        </button>
      </div>
    );
  }

  // Filtrado de boletos
  const filteredTickets = tickets.filter(t => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (searchTerm.trim() !== '') {
      const term = searchTerm.trim().toLowerCase();
      const matchNum = t.number.includes(term);
      const matchName = t.buyer_name && t.buyer_name.toLowerCase().includes(term);
      const matchPhone = t.buyer_phone && t.buyer_phone.includes(term);
      const matchNotes = t.notes && t.notes.toLowerCase().includes(term);
      const matchCoBuyer = getTicketBuyers(t).some(
        b => b.name.toLowerCase().includes(term) || (b.phone && b.phone.includes(term))
      );
      return matchNum || matchName || matchPhone || matchNotes || matchCoBuyer;
    }
    return true;
  });

  // Métricas
  const totalTickets = tickets.length;
  const availableCount = tickets.filter(t => t.status === 'available').length;
  const reservedCount = tickets.filter(t => t.status === 'reserved').length;
  const paidCount = tickets.filter(t => t.status === 'paid').length;
  const blockedCount = tickets.filter(t => t.status === 'blocked').length;
  const grossCollected = (paidCount * parseFloat(selectedRaffle.ticket_price || 0)).toFixed(2);
  const projectedRevenue = ((paidCount + reservedCount) * parseFloat(selectedRaffle.ticket_price || 0)).toFixed(2);

  // Toggle selección rápida para asignar
  const handleToggleNumberSelection = (number, status) => {
    const ticketObj = tickets.find(t => t.number === number);
    if (status !== 'available') {
      // Si ya está asignado o bloqueado, abrir directamente el modal de edición
      setEditingTicket(ticketObj);
      return;
    }

    setSelectedNumbersForAssign(prev => {
      if (prev.includes(number)) {
        return prev.filter(n => n !== number);
      } else {
        return [...prev, number].sort((a, b) => Number(a) - Number(b));
      }
    });
  };

  // Cambiar estado individual rápido
  const handleQuickStatus = async (number, newStatus) => {
    setActionLoading(number);
    try {
      await api.updateTicketStatus(selectedRaffle.id, number, newStatus);
      showFeedback(`Boleto #${number} cambiado a "${newStatus}".`);
      onRefresh();
    } catch (err) {
      showFeedback(`Error al actualizar boleto #${number}: ${err.message}`, 'error', 5000);
    } finally {
      setActionLoading(null);
    }
  };

  // Bloqueo masivo
  const handleBulkBlock = async (statusToSet = 'blocked') => {
    setBulkError(null);
    if (!bulkNumbersInput.trim()) {
      setBulkError('Ingresa los números separados por coma. Ej: 05, 12, 45');
      return;
    }
    const numbers = bulkNumbersInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (numbers.length === 0) {
      setBulkError('Ingresa al menos un número válido separado por comas.');
      return;
    }

    try {
      await api.bulkUpdateTickets(selectedRaffle.id, numbers, statusToSet);
      setBulkNumbersInput('');
      showFeedback(`${numbers.length} números marcados como "${statusToSet}".`);
      onRefresh();
    } catch (err) {
      setBulkError(`Error en actualización masiva: ${err.message}`);
    }
  };

  const openConfirmModal = (type, ticket = null) => {
    setConfirmError(null);
    setConfirmModal({ type, ticket });
  };

  const closeConfirmModal = () => {
    if (confirmLoading) return;
    setConfirmModal(null);
    setConfirmError(null);
  };

  const handleConfirmAction = async () => {
    if (!confirmModal) return;
    setConfirmError(null);
    setConfirmLoading(true);

    try {
      if (confirmModal.type === 'reset') {
        const res = await api.resetRaffle(selectedRaffle.id);
        setSelectedNumbersForAssign([]);
        setConfirmModal(null);
        showFeedback(res.message || 'Rifa reiniciada correctamente.', 'success', 4000);
        onRefresh();
      } else if (confirmModal.type === 'delete') {
        await api.deleteRaffle(selectedRaffle.id);
        setConfirmModal(null);
        if (onRaffleDeleted) onRaffleDeleted(selectedRaffle.id);
      } else if (confirmModal.type === 'release' && confirmModal.ticket) {
        const num = confirmModal.ticket.number;
        await api.updateTicketStatus(selectedRaffle.id, num, 'available');
        setConfirmModal(null);
        showFeedback(`Boleto #${num} liberado correctamente.`);
        onRefresh();
      }
    } catch (err) {
      setConfirmError(err.message || 'Ocurrió un error al completar la acción.');
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: 60 }}>

      {/* Top Banner & Title */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', border: '1.5px solid rgba(245, 158, 11, 0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ 
                background: 'rgba(245, 158, 11, 0.2)', 
                color: '#f59e0b', 
                padding: '4px 10px', 
                borderRadius: 8, 
                fontSize: '0.8rem', 
                fontWeight: 800,
                letterSpacing: '0.04em'
              }}>
                👑 EXCLUSIVO ADMINISTRADOR
              </span>
              <h2 style={{ fontSize: '1.55rem', color: '#fff', margin: 0 }}>
                Control: {selectedRaffle.title}
              </h2>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 6 }}>
              Ingresa los compradores de los números, administra pagos, edita datos y gestiona el sorteo.
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* BOTÓN PRINCIPAL: Asignar / Registrar Compra */}
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="btn btn-primary"
              style={{ fontSize: '0.9rem', padding: '10px 18px', fontWeight: 700 }}
            >
              <UserCheck size={18} />
              Registrar Compra / Asignar
            </button>

            <button
              onClick={() => setIsCustomersModalOpen(true)}
              className="btn btn-secondary"
              style={{
                fontSize: '0.86rem',
                padding: '10px 15px',
                color: '#34d399',
                borderColor: 'rgba(16, 185, 129, 0.45)',
                background: 'rgba(16, 185, 129, 0.1)',
              }}
              title="Administrar directorio interno de personas y teléfonos"
            >
              <BookUser size={16} />
              Personas ({customers.length})
            </button>

            <button
              onClick={() => setIsExportModalOpen(true)}
              className="btn btn-secondary"
              style={{
                fontSize: '0.86rem',
                padding: '10px 15px',
                color: '#38bdf8',
                borderColor: 'rgba(56, 189, 248, 0.45)',
                background: 'rgba(56, 189, 248, 0.1)',
              }}
              title="Visualizar y descargar los números comprados en un solo PDF o Imagen"
            >
              <FileDown size={16} />
              Descargar PDF / Imagen
            </button>

            <button onClick={onOpenCreateModal} className="btn btn-gold" style={{ fontSize: '0.85rem' }}>
              <PlusCircle size={16} />
              Nueva Rifa
            </button>

            <button 
              onClick={() => openConfirmModal('reset')} 
              className="btn btn-secondary" 
              style={{ fontSize: '0.85rem', color: '#fb923c', borderColor: 'rgba(249, 115, 22, 0.4)' }}
            >
              <RefreshCw size={15} />
              Reiniciar Rifa
            </button>

            <button 
              onClick={() => openConfirmModal('delete')} 
              className="btn btn-danger" 
              style={{ fontSize: '0.85rem' }}
              title="Eliminar esta rifa"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div style={{
            marginTop: 16,
            background: feedback.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            border: feedback.type === 'error' ? '1px solid #ef4444' : '1px solid #10b981',
            color: feedback.type === 'error' ? '#fca5a5' : '#86efac',
            padding: '10px 16px',
            borderRadius: 10,
            fontSize: '0.9rem',
            animation: 'fadeIn 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {feedback.type === 'error' ? <AlertCircle size={16} color="#ef4444" /> : <CheckCircle2 size={16} color="#10b981" />}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2 }}
            >
              <X size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Financial Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 6 }}>
            <span>Recaudado (Pagados)</span>
            <DollarSign size={16} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981' }}>${grossCollected}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
            {paidCount} boletos liquidados
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 6 }}>
            <span>Proyección Total</span>
            <DollarSign size={16} color="#fbbf24" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fbbf24' }}>${projectedRevenue}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
            {paidCount + reservedCount} asignados (${selectedRaffle.ticket_price} c/u)
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 6 }}>
            <span>Disponibles para Venta</span>
            <CheckCircle2 size={16} color="#38bdf8" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#38bdf8' }}>{availableCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
            De {totalTickets} números totales
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 6 }}>
            <span>Bloqueados</span>
            <Lock size={16} color="#94a3b8" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#94a3b8' }}>{blockedCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>
            Inhabilitados
          </div>
        </div>
      </div>

      {/* QUICK ASSIGN FLOATING BAR IF ADMIN CLICKED TILES */}
      {selectedNumbersForAssign.length > 0 && (
        <div className="glass-panel" style={{
          background: 'rgba(17, 24, 39, 0.95)',
          border: '1.5px solid var(--primary)',
          boxShadow: '0 8px 30px rgba(16, 185, 129, 0.35)',
          padding: '14px 20px',
          marginBottom: 20,
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, color: '#ffffff', fontSize: '0.95rem' }}>
              {selectedNumbersForAssign.length} número(s) seleccionado(s):
            </span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {selectedNumbersForAssign.map(n => (
                <span key={n} style={{
                  background: 'rgba(16, 185, 129, 0.25)',
                  color: '#34d399',
                  border: '1px solid #10b981',
                  borderRadius: 6,
                  padding: '2px 8px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                }}>
                  #{n}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setSelectedNumbersForAssign([])}
              className="btn btn-secondary"
              style={{ fontSize: '0.82rem', padding: '6px 12px' }}
            >
              <X size={14} /> Cancelar
            </button>
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="btn btn-primary"
              style={{ fontSize: '0.85rem', padding: '8px 16px', fontWeight: 700 }}
            >
              <UserCheck size={16} /> Asignar Comprador a estos #{selectedNumbersForAssign.length}
            </button>
          </div>
        </div>
      )}

      {/* QUICK VISUAL BOARD (Mini Interactive Grid for Admin) */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', color: '#fff', margin: 0 }}>
              Tablero Rápido de Números
            </h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Haz clic en números libres para seleccionarlos y asignarlos, o haz clic en uno vendido para editar al comprador.
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
            <span style={{ color: '#34d399' }}>● Disponible</span>
            <span style={{ color: '#c084fc' }}>● Pagado</span>
            <span style={{ color: '#fb923c' }}>● Reservado</span>
            <span style={{ color: '#94a3b8' }}>● Bloqueado</span>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))',
          gap: 6,
          maxHeight: 220,
          overflowY: 'auto',
          padding: '6px 2px',
        }}>
          {tickets.map(ticket => {
            const isSelected = selectedNumbersForAssign.includes(ticket.number);
            let bg = 'rgba(255, 255, 255, 0.04)';
            let borderColor = 'rgba(255, 255, 255, 0.1)';
            let color = '#94a3b8';

            if (isSelected) {
              bg = 'var(--primary)';
              borderColor = '#10b981';
              color = '#ffffff';
            } else if (ticket.status === 'available') {
              bg = 'rgba(16, 185, 129, 0.12)';
              borderColor = 'rgba(16, 185, 129, 0.35)';
              color = '#34d399';
            } else if (ticket.status === 'paid') {
              bg = 'rgba(168, 85, 247, 0.2)';
              borderColor = 'rgba(168, 85, 247, 0.5)';
              color = '#c084fc';
            } else if (ticket.status === 'reserved') {
              bg = 'rgba(249, 115, 22, 0.2)';
              borderColor = 'rgba(249, 115, 22, 0.5)';
              color = '#fb923c';
            } else if (ticket.status === 'blocked') {
              bg = 'rgba(100, 116, 139, 0.15)';
              borderColor = 'rgba(100, 116, 139, 0.3)';
              color = '#94a3b8';
            }

            return (
              <button
                key={ticket.number}
                type="button"
                onClick={() => handleToggleNumberSelection(ticket.number, ticket.status)}
                style={{
                  background: bg,
                  border: `1.5px solid ${borderColor}`,
                  borderRadius: 8,
                  padding: '6px 2px',
                  color: color,
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s ease',
                  transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                }}
                title={(() => {
                  const summary = formatTicketBuyersSummary(ticket);
                  if (!summary) return `#${ticket.number} - Libre (Click para seleccionar)`;
                  const buyersCount = getTicketBuyers(ticket).length;
                  return buyersCount > 1
                    ? `#${ticket.number} - En sociedad (${buyersCount}): ${summary} (Click para editar)`
                    : `#${ticket.number} - Comprador: ${summary} (Click para editar)`;
                })()}
              >
                {ticket.number}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bulk Tool */}
      <div className="glass-panel" style={{ padding: '18px', marginBottom: 24 }}>
        <h3 style={{ fontSize: '0.98rem', color: '#fff', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={15} color="#f59e0b" />
          Herramienta de Bloqueo Masivo Rápido
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>
          Escribe números separados por comas para bloquearlos o desbloquearlos en bloque (ej: <code>00, 07, 24, 88</code>).
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="01, 02, 03, 10..."
            value={bulkNumbersInput}
            onChange={(e) => {
              setBulkNumbersInput(e.target.value);
              if (bulkError) setBulkError(null);
            }}
            style={{
              flex: '1 1 240px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              borderRadius: 8,
              padding: '8px 12px',
              color: '#fff',
              fontSize: '0.88rem',
              outline: 'none',
              fontFamily: 'monospace',
            }}
          />

          <button onClick={() => handleBulkBlock('blocked')} className="btn btn-secondary" style={{ color: '#f87171', fontSize: '0.82rem' }}>
            <Lock size={14} /> Bloquear
          </button>

          <button onClick={() => handleBulkBlock('available')} className="btn btn-secondary" style={{ color: '#34d399', fontSize: '0.82rem' }}>
            <Unlock size={14} /> Desbloquear / Dejar Libre
          </button>
        </div>

        {bulkError && (
          <div style={{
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
          }}>
            <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>{bulkError}</span>
          </div>
        )}
      </div>

      {/* Detailed Management Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        
        {/* Table Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="#10b981" />
            Lista Completa de Boletos y Compradores
          </h3>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 240 }}>
              <Search size={15} color="var(--text-dim)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Buscar número, persona, nota..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  padding: '7px 10px 7px 32px',
                  color: '#fff',
                  fontSize: '0.82rem',
                  outline: 'none',
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                background: '#161e31',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                padding: '7px 12px',
                color: '#fff',
                fontSize: '0.82rem',
                outline: 'none',
              }}
            >
              <option value="all">Todos los estados</option>
              <option value="available">Solo Libres ({availableCount})</option>
              <option value="paid">Solo Pagados ({paidCount})</option>
              <option value="reserved">Solo Reservados ({reservedCount})</option>
              <option value="blocked">Solo Bloqueados ({blockedCount})</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '12px 14px' }}>Número</th>
                <th style={{ padding: '12px 14px' }}>Estado</th>
                <th style={{ padding: '12px 14px' }}>Persona / Comprador Asignado</th>
                <th style={{ padding: '12px 14px' }}>Notas / Pago</th>
                <th style={{ padding: '12px 14px' }}>WhatsApp Directo</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Gestión</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '32px 14px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No se encontraron boletos que coincidan.
                  </td>
                </tr>
              ) : (
                filteredTickets.map(ticket => {
                  let badge = { text: 'Disponible', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' };
                  if (ticket.status === 'reserved') badge = { text: 'Reservado', color: '#f97316', bg: 'rgba(249, 115, 22, 0.15)' };
                  if (ticket.status === 'paid') badge = { text: 'Pagado', color: '#c084fc', bg: 'rgba(168, 85, 247, 0.2)' };
                  if (ticket.status === 'blocked') badge = { text: 'Bloqueado', color: '#94a3b8', bg: 'rgba(100, 116, 139, 0.2)' };

                  const isBusy = actionLoading === ticket.number;
                  const ticketBuyers = getTicketBuyers(ticket);
                  const isSociety = ticketBuyers.length > 1;
                  const buyersWithPhone = ticketBuyers
                    .map(b => ({
                      ...b,
                      cleanPhone: b.phone ? String(b.phone).replace(/\D/g, '') : '',
                    }))
                    .filter(b => b.cleanPhone.length > 0);

                  return (
                    <tr key={ticket.number} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                      {/* Número */}
                      <td style={{ padding: '12px 14px', fontWeight: 800, fontSize: '1.05rem', color: '#fff', fontFamily: 'monospace' }}>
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
                          background: badge.bg,
                          color: badge.color,
                        }}>
                          {badge.text}
                        </span>
                      </td>

                      {/* Comprador(es) */}
                      <td style={{ padding: '12px 14px' }}>
                        {ticketBuyers.length > 0 ? (
                          <div>
                            {isSociety && (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                background: 'rgba(56, 189, 248, 0.16)',
                                color: '#38bdf8',
                                border: '1px solid rgba(56, 189, 248, 0.35)',
                                borderRadius: 999,
                                padding: '1px 8px',
                                marginBottom: 4,
                              }}>
                                <Users size={11} /> En Sociedad ({ticketBuyers.length})
                              </span>
                            )}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                              {ticketBuyers.map((b, idx) => (
                                <div key={idx}>
                                  <span style={{ fontWeight: 700, color: '#fff' }}>
                                    {isSociety ? `• ${b.name}` : b.name}
                                  </span>
                                  {b.phone && (
                                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginLeft: 6 }}>
                                      ({b.phone})
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>— Sin asignar —</span>
                        )}
                      </td>

                      {/* Notas */}
                      <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {ticket.notes ? (
                          <span title={ticket.notes} style={{ maxWidth: 160, display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {ticket.notes}
                          </span>
                        ) : (
                          <span>—</span>
                        )}
                      </td>

                      {/* WhatsApp Comprador(es) */}
                      <td style={{ padding: '12px 14px' }}>
                        {buyersWithPhone.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
                            {buyersWithPhone.map((b, idx) => {
                              const chatWaUrl = `https://api.whatsapp.com/send?phone=${b.cleanPhone}&text=${encodeURIComponent(`Hola ${b.name || ''}, te contacto de la organización de la rifa "${selectedRaffle.title}" por tu número #${ticket.number}.`)}`;
                              return (
                                <a
                                  key={idx}
                                  href={chatWaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-whatsapp"
                                  style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: 6 }}
                                >
                                  <MessageSquare size={13} />
                                  {buyersWithPhone.length > 1 ? `Chat: ${b.name.split(' ')[0]}` : 'Chat Cliente'}
                                </a>
                              );
                            })}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-dim)' }}>—</span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          {isBusy ? (
                            <Loader2 size={16} className="animate-spin" color="#10b981" />
                          ) : (
                            <>
                              {/* Editar / Gestionar modal */}
                              <button
                                onClick={() => setEditingTicket(ticket)}
                                className="btn btn-secondary"
                                style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#38bdf8' }}
                                title="Editar datos del comprador y estado"
                              >
                                <Edit3 size={13} /> Editar
                              </button>

                              {/* Si está libre, asignar rápidamente */}
                              {ticket.status === 'available' && (
                                <button
                                  onClick={() => {
                                    setSelectedNumbersForAssign([ticket.number]);
                                    setIsAssignModalOpen(true);
                                  }}
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#34d399' }}
                                  title="Asignar comprador a este número"
                                >
                                  <UserCheck size={13} /> Asignar
                                </button>
                              )}

                              {/* Si no está pagado, marcar pagado rápido */}
                              {ticket.status !== 'paid' && ticket.status !== 'available' && (
                                <button
                                  onClick={() => handleQuickStatus(ticket.number, 'paid')}
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#c084fc' }}
                                  title="Marcar como Pagado"
                                >
                                  <CheckCircle2 size={13} /> Pagado
                                </button>
                              )}

                              {/* Bloquear / Desbloquear */}
                              {ticket.status !== 'blocked' ? (
                                <button
                                  onClick={() => handleQuickStatus(ticket.number, 'blocked')}
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#f87171' }}
                                  title="Bloquear número"
                                >
                                  <Lock size={13} />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleQuickStatus(ticket.number, 'available')}
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#34d399' }}
                                  title="Desbloquear número"
                                >
                                  <Unlock size={13} />
                                </button>
                              )}

                              {/* Liberar si tiene reserva o comprador */}
                              {ticket.status !== 'available' && ticket.status !== 'blocked' && (
                                <button
                                  onClick={() => openConfirmModal('release', ticket)}
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#94a3b8' }}
                                  title="Liberar número (borrar comprador)"
                                >
                                  Liberar
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Registrar Compra / Asignar Comprador */}
      <AdminAssignModal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setSelectedNumbersForAssign([]);
        }}
        raffle={selectedRaffle}
        initialNumbers={selectedNumbersForAssign}
        customers={customers}
        onSuccess={({ numbers, buyer_name }) => {
          showFeedback(`¡Éxito! ${numbers.length} número(s) asignados a ${buyer_name}.`);
          setSelectedNumbersForAssign([]);
          loadCustomers();
          onRefresh();
        }}
      />

      {/* Modal: Editar Boleto Individual */}
      <AdminEditTicketModal
        isOpen={Boolean(editingTicket)}
        onClose={() => setEditingTicket(null)}
        raffleId={selectedRaffle.id}
        ticket={editingTicket}
        customers={customers}
        onSuccess={() => {
          showFeedback(`Boleto #${editingTicket?.number} actualizado con éxito.`);
          loadCustomers();
          onRefresh();
        }}
      />

      {/* Modal: Directorio Interno de Personas / Clientes */}
      <AdminCustomersModal
        isOpen={isCustomersModalOpen}
        onClose={() => setIsCustomersModalOpen(false)}
        customers={customers}
        onCustomersUpdated={loadCustomers}
      />

      {/* Modal: Exportar Comprados (PDF / Imagen en una sola vista) */}
      <AdminExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        raffle={selectedRaffle}
        tickets={tickets}
      />

      {/* Modal de Confirmación Unificado (Eliminar Rifa, Reiniciar Rifa, Liberar Boleto) */}
      <ConfirmModal
        isOpen={Boolean(confirmModal)}
        onClose={closeConfirmModal}
        onConfirm={handleConfirmAction}
        loading={confirmLoading}
        error={confirmError}
        variant={confirmModal?.type === 'reset' ? 'warning' : 'danger'}
        title={
          confirmModal?.type === 'delete'
            ? '¿Eliminar rifa permanentemente?'
            : confirmModal?.type === 'reset'
            ? '¿Reiniciar todos los números?'
            : `¿Liberar el boleto #${confirmModal?.ticket?.number}?`
        }
        description={
          confirmModal?.type === 'delete' ? (
            <>
              Esta acción eliminará permanentemente la rifa <strong>{selectedRaffle.title}</strong> junto con todos sus boletos y compradores registrados.
            </>
          ) : confirmModal?.type === 'reset' ? (
            <>
              Esta acción liberará TODOS los boletos de <strong>{selectedRaffle.title}</strong>, borrando los compradores y ventas registradas, dejándolos disponibles de nuevo.
            </>
          ) : (
            <>
              Se borrarán los datos de comprador asignados al número <strong>#{confirmModal?.ticket?.number}</strong> y quedará disponible para la venta.
            </>
          )
        }
        confirmText={
          confirmModal?.type === 'delete'
            ? 'Sí, Eliminar Rifa'
            : confirmModal?.type === 'reset'
            ? 'Sí, Reiniciar'
            : 'Sí, Liberar Boleto'
        }
        loadingText={
          confirmModal?.type === 'delete'
            ? 'Eliminando...'
            : confirmModal?.type === 'reset'
            ? 'Reiniciando...'
            : 'Liberando...'
        }
      />

    </div>
  );
};
