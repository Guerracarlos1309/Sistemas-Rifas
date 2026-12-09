import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { PublicNumbersView } from './components/PublicNumbersView';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CreateRaffleModal } from './components/CreateRaffleModal';
import { api } from './services/api';
import { Loader2, AlertCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import './App.css';

export function App() {
  const [raffles, setRaffles] = useState([]);
  const [selectedRaffleId, setSelectedRaffleId] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [currentView, setCurrentView] = useState('public'); // 'public' | 'admin'
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem('rifa_admin_auth') === 'true';
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cargar boletos de la rifa seleccionada
  const fetchTickets = useCallback(async (raffleId) => {
    if (!raffleId) return;
    setTicketsLoading(true);
    try {
      const ticketsData = await api.getTickets(raffleId);
      setTickets(ticketsData || []);
    } catch (err) {
      console.error('Error cargando boletos:', err);
    } finally {
      setTicketsLoading(false);
    }
  }, []);

  // Cargar lista inicial de rifas
  const fetchRaffles = useCallback(async () => {
    setError(null);
    try {
      const rafflesData = await api.getRaffles();
      setRaffles(rafflesData || []);
      if (rafflesData && rafflesData.length > 0) {
        setSelectedRaffleId(prev => prev || rafflesData[0].id);
      }
    } catch (err) {
      setError(
        'No se pudo conectar con el servidor backend en http://localhost:5000. ' +
        'Asegúrate de que el backend esté ejecutándose (npm run dev dentro de /backend).'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRaffles();
  }, [fetchRaffles]);

  useEffect(() => {
    if (selectedRaffleId) {
      fetchTickets(selectedRaffleId);
    }
  }, [selectedRaffleId, fetchTickets]);

  // Manejar cambio de vista (si intenta entrar a admin sin login, abrir modal)
  const handleViewChange = (view) => {
    if (view === 'admin' && !isAdminLoggedIn) {
      setIsLoginModalOpen(true);
      return;
    }
    setCurrentView(view);
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    localStorage.setItem('rifa_admin_auth', 'true');
    setCurrentView('admin');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('rifa_admin_auth');
    setCurrentView('public');
  };

  // Callback cuando se crea una nueva rifa
  const handleRaffleCreated = (newRaffle) => {
    setRaffles(prev => [...prev, newRaffle]);
    setSelectedRaffleId(newRaffle.id);
    fetchTickets(newRaffle.id);
  };

  // Callback cuando se elimina una rifa
  const handleRaffleDeleted = (deletedId) => {
    const remaining = raffles.filter(r => r.id !== deletedId);
    setRaffles(remaining);
    if (remaining.length > 0) {
      setSelectedRaffleId(remaining[0].id);
      fetchTickets(remaining[0].id);
    } else {
      setSelectedRaffleId(null);
      setTickets([]);
    }
  };

  const selectedRaffle = raffles.find(r => r.id === selectedRaffleId) || null;

  return (
    <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Barra de Navegación */}
      <Navbar
        raffles={raffles}
        selectedRaffleId={selectedRaffleId}
        onSelectRaffle={(id) => setSelectedRaffleId(id)}
        currentView={currentView}
        onViewChange={handleViewChange}
        onRefresh={() => {
          fetchRaffles();
          if (selectedRaffleId) fetchTickets(selectedRaffleId);
        }}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main Content Area */}
      <main style={{ maxWidth: 1200, width: '100%', margin: '0 auto', padding: '24px 20px', flex: 1 }}>
        
        {/* Banner de Error si el Backend no responde */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1.5px solid #ef4444',
            color: '#fca5a5',
            padding: '16px 20px',
            borderRadius: 14,
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <AlertCircle size={22} color="#ef4444" style={{ flexShrink: 0 }} />
              <div>
                <strong style={{ display: 'block', color: '#fff', fontSize: '0.95rem' }}>Error de Conexión</strong>
                <span style={{ fontSize: '0.85rem' }}>{error}</span>
              </div>
            </div>
            <button onClick={fetchRaffles} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
              <RefreshCw size={14} /> Reintentar
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 20px' }}>
            <Loader2 size={40} className="animate-spin" color="#10b981" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Cargando sistema de rifas...</p>
          </div>
        ) : (
          <>
            {/* VISTA 1: Panel Público (Consulta transparente de números y compradores) */}
            {currentView === 'public' && (
              <PublicNumbersView
                raffle={selectedRaffle}
                tickets={tickets}
              />
            )}

            {/* VISTA 2: Panel de Administración */}
            {currentView === 'admin' && (
              isAdminLoggedIn ? (
                <AdminPanel
                  raffles={raffles}
                  selectedRaffle={selectedRaffle}
                  tickets={tickets}
                  onSelectRaffle={(id) => setSelectedRaffleId(id)}
                  onRaffleCreated={handleRaffleCreated}
                  onRaffleDeleted={handleRaffleDeleted}
                  onRefresh={() => {
                    fetchRaffles();
                    if (selectedRaffleId) fetchTickets(selectedRaffleId);
                  }}
                  onOpenCreateModal={() => setIsCreateModalOpen(true)}
                />
              ) : (
                <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', maxWidth: 500, margin: '40px auto' }}>
                  <ShieldCheck size={48} color="#f59e0b" style={{ margin: '0 auto 16px' }} />
                  <h3 style={{ color: '#fff', fontSize: '1.3rem', marginBottom: 8 }}>
                    Área Administrativa Protegida
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20 }}>
                    Inicia sesión como administrador para registrar compradores y gestionar la rifa.
                  </p>
                  <button onClick={() => setIsLoginModalOpen(true)} className="btn btn-gold">
                    Ingresar con Clave de Administrador
                  </button>
                </div>
              )
            )}
          </>
        )}

      </main>

      {/* Modal de Login de Administrador */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Modal para Crear Nueva Rifa */}
      <CreateRaffleModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onRaffleCreated={handleRaffleCreated}
      />

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '24px 20px',
        textAlign: 'center',
        fontSize: '0.82rem',
        color: 'var(--text-dim)',
        marginTop: 'auto',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span>© 2026 RifaMaster • Sistema de Control y Transparencia de Rifas</span>
          <span>⚡ Gestión administrativa y consulta pública en tiempo real</span>
        </div>
      </footer>

    </div>
  );
}

export default App;
