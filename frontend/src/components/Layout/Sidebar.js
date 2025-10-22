import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/categories', label: 'Categorías', icon: '📁' },
    { path: '/products', label: 'Productos', icon: '📦' },
    { path: '/movements', label: 'Movimientos', icon: '🔄' },
    { path: '/suppliers', label: 'Proveedores', icon: '🏢' },
    { path: '/reports', label: 'Reportes', icon: '📋' },
    { path: '/alerts', label: 'Alertas', icon: '⚠️' },
    { path: '/invoices', label: 'Facturas', icon: '🧾' },
  ];

  return (
    <aside style={{
      width: '250px',
      backgroundColor: 'white',
      borderRight: '1px solid #e5e7eb',
      padding: '20px 0'
    }}>
      <nav>
        <ul style={{ listStyle: 'none' }}>
          {menuItems.map(item => (
            <li key={item.path}>
              <Link
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 20px',
                  textDecoration: 'none',
                  color: location.pathname === item.path ? '#2563eb' : '#374151',
                  backgroundColor: location.pathname === item.path ? '#eff6ff' : 'transparent',
                  borderRight: location.pathname === item.path ? '3px solid #2563eb' : 'none',
                  fontWeight: location.pathname === item.path ? '600' : '400'
                }}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;