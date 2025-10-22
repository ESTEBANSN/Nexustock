import React, { useState, useEffect } from 'react';
import api from '../../services/api';

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/alerts/low-stock');
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <h1 style={{ marginBottom: '20px' }}>Alertas de Stock</h1>
        <div className="card">
          <p>Cargando alertas...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Alertas de Stock</h1>
      
      {alerts.length === 0 ? (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>✅</div>
            <h3 style={{ marginBottom: '10px', color: '#16a34a' }}>¡Todo en orden!</h3>
            <p style={{ color: '#6b7280' }}>
              No hay productos con stock bajo. Todos los niveles están dentro de los parámetros establecidos.
            </p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ 
            backgroundColor: '#fef3c7', 
            padding: '15px', 
            borderRadius: '6px',
            border: '1px solid #f59e0b',
            marginBottom: '20px'
          }}>
            <p style={{ color: '#92400e', margin: 0, fontWeight: '500' }}>
              ⚠️ Se encontraron {alerts.length} productos con stock bajo
            </p>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th>Stock Actual</th>
                <th>Stock Mínimo</th>
                <th>Diferencia</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map(product => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.current_stock}</td>
                  <td>{product.min_stock}</td>
                  <td style={{ color: '#dc2626', fontWeight: 'bold' }}>
                    {product.current_stock - product.min_stock}
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626'
                    }}>
                      Crítico
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Alerts;