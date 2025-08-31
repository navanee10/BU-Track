import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaTrash, FaEdit, FaSave, FaTimes, FaCalendarAlt } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import toast from 'react-hot-toast';

const SalesModule = () => {
  const [sales, setSales] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date(),
    productName: '',
    quantity: '',
    price: '',
    notes: ''
  });

  // Load sales from localStorage on component mount
  useEffect(() => {
    const savedSales = localStorage.getItem('sales');
    if (savedSales) {
      setSales(JSON.parse(savedSales));
    }
  }, []);

  // Save sales to localStorage whenever sales change
  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);

  const calculateTotalSales = () => {
    return sales.reduce((total, sale) => {
      return total + (sale.quantity * sale.price);
    }, 0);
  };

  const calculateTotalQuantity = () => {
    return sales.reduce((total, sale) => {
      return total + sale.quantity;
    }, 0);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date: date
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.productName || !formData.quantity || !formData.price) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newSale = {
      id: Date.now(),
      date: formData.date.toISOString(),
      productName: formData.productName,
      quantity: parseInt(formData.quantity),
      price: parseFloat(formData.price),
      totalValue: parseInt(formData.quantity) * parseFloat(formData.price),
      notes: formData.notes,
      createdAt: new Date().toISOString()
    };

    setSales(prev => [...prev, newSale]);
    setFormData({
      date: new Date(),
      productName: '',
      quantity: '',
      price: '',
      notes: ''
    });
    toast.success('Sales record added successfully!');
  };

  const handleEdit = (sale) => {
    setEditingId(sale.id);
    setFormData({
      date: new Date(sale.date),
      productName: sale.productName,
      quantity: sale.quantity.toString(),
      price: sale.price.toString(),
      notes: sale.notes
    });
  };

  const handleUpdate = () => {
    if (!formData.productName || !formData.quantity || !formData.price) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSales(prev => prev.map(sale => 
      sale.id === editingId 
        ? {
            ...sale,
            date: formData.date.toISOString(),
            productName: formData.productName,
            quantity: parseInt(formData.quantity),
            price: parseFloat(formData.price),
            totalValue: parseInt(formData.quantity) * parseFloat(formData.price),
            notes: formData.notes,
            updatedAt: new Date().toISOString()
          }
        : sale
    ));

    setEditingId(null);
    setFormData({
      date: new Date(),
      productName: '',
      quantity: '',
      price: '',
      notes: ''
    });
    toast.success('Sales record updated successfully!');
  };

  const handleDelete = (id) => {
    setSales(prev => prev.filter(sale => sale.id !== id));
    toast.success('Sales record deleted successfully!');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      date: new Date(),
      productName: '',
      quantity: '',
      price: '',
      notes: ''
    });
  };

  // Get unique products for dropdown
  const uniqueProducts = [...new Set(sales.map(sale => sale.productName))];

  // Group sales by date for summary
  const salesByDate = sales.reduce((acc, sale) => {
    const date = new Date(sale.date).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = {
        totalSales: 0,
        totalQuantity: 0,
        count: 0
      };
    }
    acc[date].totalSales += sale.totalValue;
    acc[date].totalQuantity += sale.quantity;
    acc[date].count += 1;
    return acc;
  }, {});

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Sales Management</h1>
          <div className="d-flex gap-2">
            <div className="stats-card">
              <div className="stats-number">${calculateTotalSales().toLocaleString()}</div>
              <div className="stats-label">Total Sales</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">{calculateTotalQuantity()}</div>
              <div className="stats-label">Total Quantity</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mb-3">
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Date</label>
              <div style={{ position: 'relative' }}>
                <DatePicker
                  selected={formData.date}
                  onChange={handleDateChange}
                  className="form-input"
                  dateFormat="MMM dd, yyyy"
                />
                <FaCalendarAlt 
                  style={{ 
                    position: 'absolute', 
                    right: '12px', 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    color: 'var(--secondary)'
                  }} 
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input
                type="text"
                name="productName"
                value={formData.productName}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter product name"
                list="products"
              />
              <datalist id="products">
                {uniqueProducts.map(product => (
                  <option key={product} value={product} />
                ))}
              </datalist>
            </div>
          </div>
          
          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                className="form-input"
                placeholder="0"
                min="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Price ($)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="form-input"
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Total Value ($)</label>
              <input
                type="text"
                value={formData.quantity && formData.price ? 
                  (parseFloat(formData.quantity) * parseFloat(formData.price)).toFixed(2) : '0.00'
                }
                className="form-input"
                readOnly
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Notes (Optional)</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Add any additional notes..."
              rows="3"
            />
          </div>
          
          <div className="d-flex gap-2">
            {editingId ? (
              <>
                <button type="button" onClick={handleUpdate} className="btn btn-success">
                  <FaSave />
                  Update Sale
                </button>
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                  <FaTimes />
                  Cancel
                </button>
              </>
            ) : (
              <button type="submit" className="btn btn-primary">
                <FaPlus />
                Add Sale
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Sales Records</h2>
          <span className="stats-label">{sales.length} records</span>
        </div>

        {sales.length === 0 ? (
          <div className="text-center" style={{ padding: '3rem' }}>
            <p>No sales records yet. Add your first sale above!</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Price ($)</th>
                  <th>Total Value ($)</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((sale) => (
                  <motion.tr
                    key={sale.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td>{new Date(sale.date).toLocaleDateString()}</td>
                    <td>{sale.productName}</td>
                    <td>{sale.quantity}</td>
                    <td>${sale.price.toFixed(2)}</td>
                    <td>${sale.totalValue.toLocaleString()}</td>
                    <td>{sale.notes || '-'}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => handleEdit(sale)}
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(sale.id)}
                          className="btn btn-danger"
                          style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {Object.keys(salesByDate).length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Daily Sales Summary</h2>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Records</th>
                  <th>Total Quantity</th>
                  <th>Total Sales ($)</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(salesByDate)
                  .sort(([a], [b]) => new Date(b) - new Date(a))
                  .map(([date, data]) => (
                  <tr key={date}>
                    <td>{date}</td>
                    <td>{data.count}</td>
                    <td>{data.totalQuantity}</td>
                    <td>${data.totalSales.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesModule;
