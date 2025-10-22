import React, { useState, useEffect } from 'react';
import api from '../../services/api';

function InvoiceGenerator() {
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    customer_address: '',
    tax: 16, // 16% por defecto
    due_date: '',
    notes: ''
  });
  
  const [invoiceItems, setInvoiceItems] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchInvoices();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchInvoices = async () => {
    try {
      const response = await api.get('/invoices');
      setInvoices(response.data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    }
  };

  const addItem = () => {
    setInvoiceItems([...invoiceItems, { product_id: '', product_name: '', quantity: 1, unit_price: 0, total_price: 0 }]);
  };

  const removeItem = (index) => {
    const newItems = invoiceItems.filter((_, i) => i !== index);
    setInvoiceItems(newItems);
  };

  const updateItem = (index, field, value) => {
    const newItems = [...invoiceItems];
    
    if (field === 'product_id') {
      const product = products.find(p => p.id === parseInt(value));
      if (product) {
        newItems[index].product_id = product.id;
        newItems[index].product_name = product.name;
        newItems[index].unit_price = product.selling_price;
        newItems[index].total_price = product.selling_price * newItems[index].quantity;
      }
    } else if (field === 'quantity') {
      newItems[index].quantity = parseInt(value) || 0;
      newItems[index].total_price = newItems[index].unit_price * newItems[index].quantity;
    } else if (field === 'unit_price') {
      newItems[index].unit_price = parseFloat(value) || 0;
      newItems[index].total_price = newItems[index].unit_price * newItems[index].quantity;
    }
    
    setInvoiceItems(newItems);
  };

  const calculateTotals = () => {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total_price, 0);
    const taxAmount = subtotal * (formData.tax / 100);
    const total = subtotal + taxAmount;
    
    return { subtotal, taxAmount, total };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (invoiceItems.length === 0) {
      alert('Agrega al menos un producto a la factura');
      return;
    }

    if (!formData.customer_name) {
      alert('El nombre del cliente es requerido');
      return;
    }

    setLoading(true);

    try {
      const { subtotal, total } = calculateTotals();
      
      const invoiceData = {
        ...formData,
        subtotal: subtotal,
        total: total,
        items: invoiceItems
      };

      await api.post('/invoices', invoiceData);
      alert('Factura creada exitosamente!');
      setShowForm(false);
      resetForm();
      fetchInvoices();
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Error creando factura');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      customer_address: '',
      tax: 16,
      due_date: '',
      notes: ''
    });
    setInvoiceItems([]);
  };

  const generateInvoicePDF = async (invoiceId) => {
    try {
      const response = await api.get(`/invoices/${invoiceId}/pdf`);
      if (response.data.pdf_data) {
        const link = document.createElement('a');
        link.href = `data:application/pdf;base64,${response.data.pdf_data}`;
        link.download = `factura_${invoiceId}.pdf`;
        link.click();
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generando PDF de la factura');
    }
  };

  const { subtotal, taxAmount, total } = calculateTotals();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Generador de Facturas</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Nueva Factura
        </button>
      </div>

      {/* Lista de Facturas */}
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Facturas Generadas</h2>
        
        {invoices.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
            No hay facturas generadas aún
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => (
                <tr key={invoice.id}>
                  <td>{invoice.invoice_number}</td>
                  <td>{invoice.customer_name}</td>
                  <td>{new Date(invoice.issue_date).toLocaleDateString()}</td>
                  <td>${invoice.total.toFixed(2)}</td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: invoice.status === 'paid' ? '#dcfce7' : 
                                     invoice.status === 'cancelled' ? '#fecaca' : '#fef3c7',
                      color: invoice.status === 'paid' ? '#166534' : 
                            invoice.status === 'cancelled' ? '#dc2626' : '#92400e'
                    }}>
                      {invoice.status === 'paid' ? 'Pagada' : 
                       invoice.status === 'cancelled' ? 'Cancelada' : 'Pendiente'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-primary"
                      style={{ marginRight: '10px', padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => generateInvoicePDF(invoice.id)}
                    >
                      📄 PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal de Nueva Factura */}
      {showForm && (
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
          zIndex: 1000,
          overflowY: 'auto',
          padding: '20px'
        }}>
          <div className="card" style={{ width: '90%', maxWidth: '1000px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '20px' }}>Nueva Factura</h2>

            <form onSubmit={handleSubmit}>
              {/* Información del Cliente */}
              <div style={{ marginBottom: '30px' }}>
                <h3 style={{ marginBottom: '15px' }}>Información del Cliente</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label">Nombre *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={formData.customer_email}
                      onChange={(e) => setFormData({...formData, customer_email: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Teléfono</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.customer_phone}
                      onChange={(e) => setFormData({...formData, customer_phone: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">% Impuesto</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.tax}
                      onChange={(e) => setFormData({...formData, tax: parseFloat(e.target.value) || 0})}
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Dirección</label>
                  <textarea
                    className="form-input"
                    rows="2"
                    value={formData.customer_address}
                    onChange={(e) => setFormData({...formData, customer_address: e.target.value})}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label">Fecha Vencimiento</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.due_date}
                      onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Notas</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Items de la Factura */}
              <div style={{ marginBottom: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3>Productos</h3>
                  <button type="button" className="btn btn-success" onClick={addItem}>
                    + Agregar Producto
                  </button>
                </div>

                {invoiceItems.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px' }}>
                    No hay productos agregados
                  </p>
                ) : (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Precio Unit.</th>
                        <th>Total</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoiceItems.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <select
                              className="form-input"
                              value={item.product_id}
                              onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                              style={{ width: '100%' }}
                            >
                              <option value="">Seleccionar producto</option>
                              {products.map(product => (
                                <option key={product.id} value={product.id}>
                                  {product.name} - ${product.selling_price}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-input"
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                              min="1"
                              style={{ width: '80px' }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-input"
                              value={item.unit_price}
                              onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                              min="0"
                              step="0.01"
                              style={{ width: '100px' }}
                            />
                          </td>
                          <td>${item.total_price.toFixed(2)}</td>
                          <td>
                            <button 
                              type="button"
                              className="btn btn-danger"
                              onClick={() => removeItem(index)}
                              style={{ padding: '5px 10px', fontSize: '12px' }}
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Totales */}
              <div style={{ 
                backgroundColor: '#f8fafc', 
                padding: '20px', 
                borderRadius: '8px',
                marginBottom: '20px'
              }}>
                <h3 style={{ marginBottom: '15px' }}>Resumen</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', maxWidth: '300px' }}>
                  <div>Subtotal:</div>
                  <div style={{ textAlign: 'right' }}>${subtotal.toFixed(2)}</div>
                  
                  <div>Impuesto ({formData.tax}%):</div>
                  <div style={{ textAlign: 'right' }}>${taxAmount.toFixed(2)}</div>
                  
                  <div style={{ fontWeight: 'bold', borderTop: '1px solid #e5e7eb', paddingTop: '10px' }}>
                    Total:
                  </div>
                  <div style={{ 
                    fontWeight: 'bold', 
                    textAlign: 'right', 
                    borderTop: '1px solid #e5e7eb', 
                    paddingTop: '10px' 
                  }}>
                    ${total.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  style={{ backgroundColor: '#6b7280', color: 'white' }}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading || invoiceItems.length === 0}
                >
                  {loading ? 'Creando...' : 'Generar Factura'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default InvoiceGenerator;