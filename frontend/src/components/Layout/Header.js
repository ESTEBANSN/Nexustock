import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

function Header() {
  const { user, logout } = useAuth();

  return (
    <header style={{
      backgroundColor: 'white',
      padding: '15px 30px',
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Logo placeholder - replace with your actual logo */}
        <div style={{
          width: '40px',
          height: '40px',
          backgroundColor: '#2563eb',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '18px'
        }}>
          NS
        </div>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
            NexuStock
          </h1>
          <p style={{ fontSize: '12px', color: '#6b7280' }}>
            El futuro del stock hoy
          </p>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <span style={{ color: '#374151' }}>Bienvenido, {user?.full_name}</span>
        <button 
          onClick={logout}
          className="btn btn-primary"
          style={{ padding: '8px 16px', fontSize: '14px' }}
        >
          Cerrar Sesión
        </button>
      </div>
    </header>
  );
}

export default Header;