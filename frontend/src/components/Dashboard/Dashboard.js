import React, { useState, useEffect } from 'react';
import api from '../../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    totalCategories: 0,
    totalSuppliers: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [productsRes, categoriesRes, suppliersRes, alertsRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/suppliers'),
        api.get('/alerts/low-stock')
      ]);

      setStats({
        totalProducts: productsRes.data.length,
        lowStock: alertsRes.data.length,
        totalCategories: categoriesRes.data.length,
        totalSuppliers: suppliersRes.data.length
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className="card" style={{ flex: 1, minWidth: '200px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '5px' }}>{title}</p>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>{value}</h3>
        </div>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '8px',
          backgroundColor: color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px'
        }}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <h1 style={{ marginBottom: '20px', color: '#1f2937' }}>Dashboard</h1>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '30px' }}>
        <StatCard 
          title="Total Productos" 
          value={stats.totalProducts} 
          icon="📦" 
          color="#dbeafe" 
        />
        <StatCard 
          title="Stock Bajo" 
          value={stats.lowStock} 
          icon="⚠️" 
          color="#fef3c7" 
        />
        <StatCard 
          title="Categorías" 
          value={stats.totalCategories} 
          icon="📁" 
          color="#dcfce7" 
        />
        <StatCard 
          title="Proveedores" 
          value={stats.totalSuppliers} 
          icon="🏢" 
          color="#f3e8ff" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '15px' }}>Actividad Reciente</h3>
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px' }}>
            Próximamente: Gráficos y actividad reciente
          </p>
        </div>
        
        <div className="card">
          <h3 style={{ marginBottom: '15px' }}>Alertas de Stock</h3>
          {stats.lowStock > 0 ? (
            <div style={{ 
              backgroundColor: '#fef3c7', 
              padding: '15px', 
              borderRadius: '6px',
              border: '1px solid #f59e0b'
            }}>
              <p style={{ color: '#92400e', margin: 0 }}>
                ⚠️ Tienes {stats.lowStock} productos con stock bajo
              </p>
            </div>
          ) : (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px' }}>
              ✅ Todo el stock está en niveles óptimos
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;