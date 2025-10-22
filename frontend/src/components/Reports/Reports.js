import React, { useState } from 'react';
import api from '../../services/api';

function Reports() {
  const [loading, setLoading] = useState('');
  const [movementDates, setMovementDates] = useState({
    start_date: '',
    end_date: ''
  });
  const [importFile, setImportFile] = useState(null);
  const [importType, setImportType] = useState('products');

  const generateInventoryReport = async () => {
    setLoading('inventory');
    try {
      const response = await api.get('/reports/inventory');
      if (response.data.pdf_data) {
        downloadPDF(response.data.pdf_data, 'reporte_inventario.pdf');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generando reporte de inventario');
    } finally {
      setLoading('');
    }
  };

  const generateMovementsReport = async () => {
    if (!movementDates.start_date || !movementDates.end_date) {
      alert('Por favor selecciona ambas fechas');
      return;
    }
    
    setLoading('movements');
    try {
      const response = await api.get('/reports/movements', {
        params: {
          start_date: movementDates.start_date,
          end_date: movementDates.end_date
        }
      });
      if (response.data.pdf_data) {
        downloadPDF(response.data.pdf_data, 'reporte_movimientos.pdf');
      } else if (response.data.error) {
        alert(response.data.error);
      }
    } catch (error) {
      console.error('Error generating movements report:', error);
      alert('Error generando reporte de movimientos');
    } finally {
      setLoading('');
    }
  };

  const exportToExcel = async (exportType) => {
    setLoading(`export-${exportType}`);
    try {
      const response = await api.get(`/export/excel/${exportType}`, {
        responseType: 'blob'
      });
      
      // Crear blob y descargar
      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nexustock_${exportType}_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exportando a Excel');
    } finally {
      setLoading('');
    }
  };

  const handleImport = async () => {
    if (!importFile) {
      alert('Por favor selecciona un archivo');
      return;
    }

    setLoading(`import-${importType}`);
    try {
      const formData = new FormData();
      formData.append('file', importFile);

      const response = await api.post(`/import/excel/${importType}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.message) {
        alert(response.data.message);
        setImportFile(null);
        // Limpiar input file
        document.getElementById('import-file').value = '';
      } else if (response.data.error) {
        alert(response.data.error);
      }
    } catch (error) {
      console.error('Error importing from Excel:', error);
      alert('Error importando desde Excel');
    } finally {
      setLoading('');
    }
  };

  const downloadPDF = (pdfData, filename) => {
    const link = document.createElement('a');
    link.href = `data:application/pdf;base64,${pdfData}`;
    link.download = filename;
    link.click();
  };

  const handleFileChange = (e) => {
    setImportFile(e.target.files[0]);
  };

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Reportes y Herramientas</h1>
      
      <div style={{ display: 'grid', gap: '20px' }}>
        
        {/* Reportes PDF */}
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Generar Reportes PDF</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <h3 style={{ marginBottom: '10px' }}>Reporte de Inventario</h3>
              <p style={{ color: '#6b7280', marginBottom: '15px' }}>
                Genera un reporte completo del inventario actual en formato PDF.
              </p>
              <button 
                className="btn btn-primary"
                onClick={generateInventoryReport}
                disabled={loading === 'inventory'}
              >
                {loading === 'inventory' ? 'Generando...' : 'Descargar PDF'}
              </button>
            </div>

            <div style={{ padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <h3 style={{ marginBottom: '10px' }}>Reporte de Movimientos</h3>
              <p style={{ color: '#6b7280', marginBottom: '15px' }}>
                Reporte de movimientos por rango de fechas.
              </p>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                  Fecha Inicio:
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={movementDates.start_date}
                  onChange={(e) => setMovementDates({...movementDates, start_date: e.target.value})}
                />
              </div>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                  Fecha Fin:
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={movementDates.end_date}
                  onChange={(e) => setMovementDates({...movementDates, end_date: e.target.value})}
                />
              </div>
              
              <button 
                className="btn btn-primary"
                onClick={generateMovementsReport}
                disabled={loading === 'movements'}
              >
                {loading === 'movements' ? 'Generando...' : 'Descargar PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Exportar a Excel */}
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Exportar a Excel</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div style={{ textAlign: 'center', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <h4 style={{ marginBottom: '10px' }}>Productos</h4>
              <button 
                className="btn btn-success"
                onClick={() => exportToExcel('products')}
                disabled={loading === 'export-products'}
                style={{ width: '100%' }}
              >
                {loading === 'export-products' ? 'Exportando...' : '📦 Exportar'}
              </button>
            </div>

            <div style={{ textAlign: 'center', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <h4 style={{ marginBottom: '10px' }}>Categorías</h4>
              <button 
                className="btn btn-success"
                onClick={() => exportToExcel('categories')}
                disabled={loading === 'export-categories'}
                style={{ width: '100%' }}
              >
                {loading === 'export-categories' ? 'Exportando...' : '📁 Exportar'}
              </button>
            </div>

            <div style={{ textAlign: 'center', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <h4 style={{ marginBottom: '10px' }}>Proveedores</h4>
              <button 
                className="btn btn-success"
                onClick={() => exportToExcel('suppliers')}
                disabled={loading === 'export-suppliers'}
                style={{ width: '100%' }}
              >
                {loading === 'export-suppliers' ? 'Exportando...' : '🏢 Exportar'}
              </button>
            </div>

            <div style={{ textAlign: 'center', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <h4 style={{ marginBottom: '10px' }}>Movimientos</h4>
              <button 
                className="btn btn-success"
                onClick={() => exportToExcel('movements')}
                disabled={loading === 'export-movements'}
                style={{ width: '100%' }}
              >
                {loading === 'export-movements' ? 'Exportando...' : '🔄 Exportar'}
              </button>
            </div>
          </div>
        </div>

        {/* Importar desde Excel */}
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Importar desde Excel</h2>
          
          <div style={{ maxWidth: '500px' }}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                Tipo de Datos:
              </label>
              <select
                className="form-input"
                value={importType}
                onChange={(e) => setImportType(e.target.value)}
              >
                <option value="products">Productos</option>
                <option value="categories">Categorías</option>
                <option value="suppliers">Proveedores</option>
              </select>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                Archivo Excel:
              </label>
              <input
                id="import-file"
                type="file"
                className="form-input"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
              />
              <small style={{ color: '#6b7280' }}>
                Solo archivos Excel (.xlsx, .xls)
              </small>
            </div>

            <button 
              className="btn btn-primary"
              onClick={handleImport}
              disabled={loading.startsWith('import-')}
            >
              {loading.startsWith('import-') ? 'Importando...' : '📥 Importar Datos'}
            </button>

            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#f3f4f6', borderRadius: '4px' }}>
              <h4 style={{ marginBottom: '10px' }}>Instrucciones:</h4>
              <ul style={{ color: '#6b7280', fontSize: '14px', paddingLeft: '20px' }}>
                <li>Primero exporta los datos para ver el formato requerido</li>
                <li>Mantén los nombres de columnas iguales</li>
                <li>Para productos, las categorías y proveedores deben existir previamente</li>
                <li>Los registros duplicados serán ignorados</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;