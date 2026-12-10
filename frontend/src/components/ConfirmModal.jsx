import React from 'react';
import { AlertTriangle, Trash2, X, AlertCircle, Loader2 } from 'lucide-react';

/**
 * Modal reutilizable de confirmación para acciones destructivas (eliminar, reiniciar, liberar).
 */
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Confirmar acción?',
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  loading = false,
  loadingText = 'Procesando...',
  error = null,
  variant = 'danger', // 'danger' | 'warning'
}) => {
  if (!isOpen) return null;

  const isDanger = variant === 'danger';
  const accentColor = isDanger ? '#ef4444' : '#f97316';
  const borderColor = isDanger ? 'rgba(239, 68, 68, 0.45)' : 'rgba(249, 115, 22, 0.45)';
  const confirmBg = isDanger ? '#dc2626' : '#ea580c';
  const Icon = isDanger ? Trash2 : AlertTriangle;

  return (
    <div
      onClick={() => !loading && onClose()}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 320,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel"
        style={{
          maxWidth: 440,
          width: '100%',
          padding: '26px',
          background: '#111726',
          border: `1.5px solid ${borderColor}`,
          boxShadow: '0 22px 60px rgba(0, 0, 0, 0.85)',
          borderRadius: 18,
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: loading ? 'not-allowed' : 'pointer',
            padding: 4,
          }}
        >
          <X size={19} />
        </button>

        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: isDanger ? 'rgba(239, 68, 68, 0.16)' : 'rgba(249, 115, 22, 0.16)',
            border: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <Icon size={28} color={accentColor} />
        </div>

        <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: 10 }}>
          {title}
        </h3>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20, lineHeight: 1.5 }}>
          {description}
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '10px 12px',
              borderRadius: 10,
              fontSize: '0.84rem',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              textAlign: 'left',
            }}
          >
            <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{ flex: 1, padding: '10px' }}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn btn-primary"
            style={{
              flex: 1.2,
              padding: '10px',
              background: confirmBg,
              boxShadow: isDanger
                ? '0 4px 14px rgba(239, 68, 68, 0.35)'
                : '0 4px 14px rgba(249, 115, 22, 0.35)',
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{loadingText}</span>
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
