import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import MovementForm from './MovementForm';

function MovementList() {
  const [movements, setMovements] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchMovements();
  }, []);

  const fetchMovements = async () => {
    try {
      const response = await api.get('/movements');
      setMovements(response.data);
    } catch (error) {
      console.error('Error fetching movements:', error);
    }
  };

  const handleCreate = () => {
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
  };

  const handleFormSubmit = () => {
    fetchMovements();
    handleFormClose();
  };

  const getMovementTypeText = (type) => {
    return type === 'in' ? 'Entrada' : 'Salida';
  };

  const getMovementTypeColor = (type) => {
    return type === 'in' ? '#16a34a' : '#dc2626';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Registro de Movimientos</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Nuevo Movimiento
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Lote</th>
              <th>Fecha</th>
              <th>Notas</th>
            </tr>
          </thead>
          <tbody>
            {movements.map(movement => (
              <tr key={movement.id}>
                <td>{movement.id}</td>
                <td>{movement.product_id}</td>
                <td>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500',
                    backgroundColor: `${getMovementTypeColor(movement.movement_type)}20`,
                    color: getMovementTypeColor(movement.movement_type)
                  }}>
                    {getMovementTypeText(movement.movement_type)}
                  </span>
                </td>
                <td>{movement.quantity}</td>
                <td>{movement.lot_number || '-'}</td>
                <td>{new Date(movement.movement_date).toLocaleString()}</td>
                <td>{movement.notes || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <MovementForm 
          onClose={handleFormClose}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  );
}

export default MovementList;