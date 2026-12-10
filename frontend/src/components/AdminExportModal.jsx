import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  FileDown,
  Image as ImageIcon,
  FileText,
  CheckCircle2,
  Users,
  Eye,
} from 'lucide-react';
import {
  renderBoughtTicketsCanvas,
  canvasToSinglePagePdfBlob,
  getExportableBoughtTickets,
  getAvailableTickets,
  buildSafeFileName,
} from '../utils/exportBoughtTickets';

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const AdminExportModal = ({ isOpen, onClose, raffle, tickets = [] }) => {
  const [filterMode, setFilterMode] = useState('bought'); // 'bought' | 'paid'
  const [includeBuyers, setIncludeBuyers] = useState(true);
  const [previewUrl, setPreviewUrl] = useState('');
  const [downloadedNotice, setDownloadedNotice] = useState('');
  const canvasRef = useRef(null);

  const boughtTickets = getExportableBoughtTickets(tickets, filterMode);
  const availableTickets = getAvailableTickets(tickets);
  const totalBoughtCount = tickets.filter((t) => t.status === 'paid' || t.status === 'reserved').length;
  const paidCount = tickets.filter((t) => t.status === 'paid').length;

  useEffect(() => {
    if (!isOpen || !raffle) return;
    const canvas = renderBoughtTicketsCanvas({
      raffle,
      tickets,
      filterMode,
      includeBuyers,
    });
    canvasRef.current = canvas;
    setPreviewUrl(canvas.toDataURL('image/png'));
  }, [isOpen, raffle, tickets, filterMode, includeBuyers]);

  if (!isOpen || !raffle) return null;

  const handleDownloadImage = () => {
    const canvas =
      canvasRef.current ||
      renderBoughtTicketsCanvas({ raffle, tickets, filterMode, includeBuyers });
    canvas.toBlob((blob) => {
      if (!blob) return;
      const filename = buildSafeFileName(raffle.title, 'numeros-vendidos-y-disponibles', 'png');
      triggerBlobDownload(blob, filename);
      setDownloadedNotice('Imagen PNG descargada correctamente.');
      setTimeout(() => setDownloadedNotice(''), 3000);
    }, 'image/png');
  };

  const handleDownloadPdf = () => {
    const canvas =
      canvasRef.current ||
      renderBoughtTicketsCanvas({ raffle, tickets, filterMode, includeBuyers });
    const pdfBlob = canvasToSinglePagePdfBlob(canvas);
    const filename = buildSafeFileName(raffle.title, 'numeros-vendidos-y-disponibles', 'pdf');
    triggerBlobDownload(pdfBlob, filename);
    setDownloadedNotice('PDF de una sola página descargado correctamente.');
    setTimeout(() => setDownloadedNotice(''), 3000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.82)',
        backdropFilter: 'blur(8px)',
        zIndex: 280,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="glass-panel"
        style={{
          maxWidth: 920,
          width: '100%',
          maxHeight: '92vh',
          background: '#111726',
          border: '1.5px solid rgba(56, 189, 248, 0.35)',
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
            padding: '18px 24px',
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
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #38bdf8, #0284c7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FileDown size={22} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.22rem', color: '#fff', margin: 0 }}>
                Exportar Números Vendidos y Disponibles (Vista Única)
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Visualiza en una sola hoja los números vendidos y los disponibles, y descárgalos en PDF o Imagen.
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

        {/* Options Toolbar */}
        <div
          style={{
            padding: '14px 24px',
            borderBottom: '1px solid var(--border-color)',
            background: 'rgba(255, 255, 255, 0.02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setFilterMode('bought')}
              className="btn btn-secondary"
              style={{
                padding: '7px 12px',
                fontSize: '0.8rem',
                background: filterMode === 'bought' ? 'rgba(168, 85, 247, 0.25)' : undefined,
                borderColor: filterMode === 'bought' ? '#a855f7' : undefined,
                color: filterMode === 'bought' ? '#e9d5ff' : undefined,
              }}
            >
              Pagados y Apartados ({totalBoughtCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('paid')}
              className="btn btn-secondary"
              style={{
                padding: '7px 12px',
                fontSize: '0.8rem',
                background: filterMode === 'paid' ? 'rgba(16, 185, 129, 0.22)' : undefined,
                borderColor: filterMode === 'paid' ? '#10b981' : undefined,
                color: filterMode === 'paid' ? '#6ee7b7' : undefined,
              }}
            >
              Solo Pagados ({paidCount})
            </button>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.82rem',
              color: '#e2e8f0',
              cursor: 'pointer',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-color)',
              borderRadius: 8,
              padding: '6px 12px',
            }}
          >
            <input
              type="checkbox"
              checked={includeBuyers}
              onChange={(e) => setIncludeBuyers(e.target.checked)}
              style={{ accentColor: '#10b981' }}
            />
            <Users size={14} color="#38bdf8" />
            Mostrar nombres de compradores
          </label>
        </div>

        {/* Live Single-Page Preview */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '18px 24px',
            background: '#070b14',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Eye size={14} color="#38bdf8" />
              Vista previa exacta (1 sola imagen / 1 sola página PDF) • {boughtTickets.length} vendido(s) y {availableTickets.length} disponible(s)
            </span>
            {downloadedNotice && (
              <span style={{ color: '#34d399', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={14} /> {downloadedNotice}
              </span>
            )}
          </div>

          {previewUrl ? (
            <div
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
              }}
            >
              <img
                src={previewUrl}
                alt="Vista previa de números comprados"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <button type="button" onClick={onClose} className="btn btn-secondary" style={{ padding: '10px 18px' }}>
            Cerrar
          </button>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleDownloadImage}
              disabled={tickets.length === 0}
              className="btn btn-primary"
              style={{ padding: '10px 18px', fontSize: '0.9rem' }}
            >
              <ImageIcon size={17} />
              Descargar Imagen (PNG)
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={tickets.length === 0}
              className="btn btn-gold"
              style={{ padding: '10px 18px', fontSize: '0.9rem' }}
            >
              <FileText size={17} />
              Descargar PDF (1 Página)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

