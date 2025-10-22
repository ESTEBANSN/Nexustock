import React, { useState, useEffect } from 'react';
import api from '../../services/api';

function MovementForm({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    product_id: '',
    movement_type: 'in',
    quantity: 1,
    lot_number: '',
    notes: ''
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/movements', formData);
      onSubmit();
    } catch (error) {
      console.error('Error creating movement:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'number' ? parseInt(e.target.value) : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="card" style={{ width: '500px', maxWidth: '90vw' }}>
        <h2 style={{ marginBottom: '20px' }}>
          Nuevo Movimiento
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Producto *</label>
            <select
              name="product_id"
              className="form-input"
              value={formData.product_id}
              onChange={handleChange}
              required
            >
              <option value="">Seleccionar producto</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} (Stock: {product.current_stock})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tipo de Movimiento *</label>
            <select
              name="movement_type"
              className="form-input"
              value={formData.movement_type}
              onChange={handleChange}
              required
            >
              <option value="in">Entrada</option>
              <option value="out">Salida</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Cantidad *</label>
            <input
              type="number"
              name="quantity"
              className="form-input"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Número de Lote</label>
            <input
              type="text"
              name="lot_number"
              className="form-input"
              value={formData.lot_number}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Notas</label>
            <textarea
              name="notes"
              className="form-input"
              rows="3"
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button 
              type="button" 
              className="btn"
              onClick={onClose}
              style={{ backgroundColor: '#6b7280', color: 'white' }}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Crear Movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MovementForm;