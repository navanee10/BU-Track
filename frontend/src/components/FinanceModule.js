import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaTrash, FaEdit, FaSave, FaTimes, FaFilter, FaDollarSign } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import toast from 'react-hot-toast';

const FinanceModule = () => {
  const [costs, setCosts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date(),
    description: '',
    amount: '',
    category: '',
    notes: ''
  });
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    category: '',
    minAmount: '',
    maxAmount: ''
  });

  // Load costs from localStorage on component mount
  useEffect(() => {
    const savedCosts = localStorage.getItem('costs');
    if (savedCosts) {
      setCosts(JSON.parse(savedCosts));
    }
  }, []);

  // Save costs to localStorage whenever costs change
  useEffect(() => {
    localStorage.setItem('costs', JSON.stringify(costs));
  }, [costs]);

  // Get sales data from localStorage
  const getSalesData = () => {
    const savedSales = localStorage.getItem('sales');
    return savedSales ? JSON.parse(savedSales) : [];
  };

  const calculateTotalSales = () => {
    const sales = getSalesData();
    return sales.reduce((total, sale) => {
      return total + (sale.quantity * sale.price);
    }, 0);
  };

  const calculateTotalCosts = () => {
    return costs.reduce((total, cost) => {
      return total + parseFloat(cost.amount);
    }, 0);
  };

  const calculateProfit = () => {
    return calculateTotalSales() - calculateTotalCosts();
  };

  const getFilteredCosts = () => {
    let filtered = [...costs];

    if (filters.startDate) {
      filtered = filtered.filter(cost => new Date(cost.date) >= filters.startDate);
    }

    if (filters.endDate) {
      filtered = filtered.filter(cost => new Date(cost.date) <= filters.endDate);
    }

    if (filters.category) {
      filtered = filtered.filter(cost => 
        cost.category.toLowerCase().includes(filters.category.toLowerCase())
      );
    }

    if (filters.minAmount) {
      filtered = filtered.filter(cost => parseFloat(cost.amount) >= parseFloat(filters.minAmount));
    }

    if (filters.maxAmount) {
      filtered = filtered.filter(cost => parseFloat(cost.amount) <= parseFloat(filters.maxAmount));
    }

    return filtered;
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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.description || !formData.amount || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newCost = {
      id: Date.now(),
      date: formData.date.toISOString(),
      description: formData.description,
      amount: parseFloat(formData.amount),
      category: formData.category,
      notes: formData.notes,
      createdAt: new Date().toISOString()
    };

    setCosts(prev => [...prev, newCost]);
    setFormData({
      date: new Date(),
      description: '',
      amount: '',
      category: '',
      notes: ''
    });
    toast.success('Cost record added successfully!');
  };

  const handleEdit = (cost) => {
    setEditingId(cost.id);
    setFormData({
      date: new Date(cost.date),
      description: cost.description,
      amount: cost.amount.toString(),
      category: cost.category,
      notes: cost.notes
    });
  };

  const handleUpdate = () => {
    if (!formData.description || !formData.amount || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    setCosts(prev => prev.map(cost => 
      cost.id === editingId 
        ? {
            ...cost,
            date: formData.date.toISOString(),
            description: formData.description,
            amount: parseFloat(formData.amount),
            category: formData.category,
            notes: formData.notes,
            updatedAt: new Date().toISOString()
          }
        : cost
    ));

    setEditingId(null);
    setFormData({
      date: new Date(),
      description: '',
      amount: '',
      category: '',
      notes: ''
    });
    toast.success('Cost record updated successfully!');
  };

  const handleDelete = (id) => {
    setCosts(prev => prev.filter(cost => cost.id !== id));
    toast.success('Cost record deleted successfully!');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      date: new Date(),
      description: '',
      amount: '',
      category: '',
      notes: ''
    });
  };

  const clearFilters = () => {
    setFilters({
      startDate: null,
      endDate: null,
      category: '',
      minAmount: '',
      maxAmount: ''
    });
  };

  const filteredCosts = getFilteredCosts();
  const totalSales = calculateTotalSales();
  const totalCosts = calculateTotalCosts();
  const profit = calculateProfit();

  // Get unique categories for dropdown
  const uniqueCategories = [...new Set(costs.map(cost => cost.category))];

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Finance Management</h1>
          <div className="d-flex gap-2">
            <div className="stats-card">
              <div className="stats-number">${totalSales.toLocaleString()}</div>
              <div className="stats-label">Total Sales</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">${totalCosts.toLocaleString()}</div>
              <div className="stats-label">Total Costs</div>
            </div>
            <div className="stats-card">
              <div className="stats-number" style={{ color: profit >= 0 ? 'var(--success)' : 'var(--error)' }}>
                ${profit.toLocaleString()}
              </div>
              <div className="stats-label">Net Profit</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mb-3">
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Date</label>
              <DatePicker
                selected={formData.date}
                onChange={handleDateChange}
                className="form-input"
                dateFormat="MMM dd, yyyy"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="form-input"
                placeholder="e.g., Rent, Utilities, Marketing"
                list="categories"
              />
              <datalist id="categories">
                {uniqueCategories.map(category => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
          </div>
          
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter cost description"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Amount ($)</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                className="form-input"
                placeholder="0.00"
                step="0.01"
                min="0"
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
                  Update Cost
                </button>
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                  <FaTimes />
                  Cancel
                </button>
              </>
            ) : (
              <button type="submit" className="btn btn-primary">
                <FaPlus />
                Add Cost
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Filters</h2>
          <button onClick={clearFilters} className="btn btn-secondary">
            Clear Filters
          </button>
        </div>
        
        <div className="grid grid-3">
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <DatePicker
              selected={filters.startDate}
              onChange={(date) => setFilters(prev => ({ ...prev, startDate: date }))}
              className="form-input"
              dateFormat="MMM dd, yyyy"
              placeholderText="Select start date"
            />
          </div>
          <div className="form-group">
            <label className="form-label">End Date</label>
            <DatePicker
              selected={filters.endDate}
              onChange={(date) => setFilters(prev => ({ ...prev, endDate: date }))}
              className="form-input"
              dateFormat="MMM dd, yyyy"
              placeholderText="Select end date"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input
              type="text"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="form-input"
              placeholder="Filter by category"
            />
          </div>
        </div>
        
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Min Amount ($)</label>
            <input
              type="number"
              name="minAmount"
              value={filters.minAmount}
              onChange={handleFilterChange}
              className="form-input"
              placeholder="0.00"
              step="0.01"
              min="0"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Max Amount ($)</label>
            <input
              type="number"
              name="maxAmount"
              value={filters.maxAmount}
              onChange={handleFilterChange}
              className="form-input"
              placeholder="0.00"
              step="0.01"
              min="0"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Cost Records</h2>
          <span className="stats-label">{filteredCosts.length} records</span>
        </div>

        {filteredCosts.length === 0 ? (
          <div className="text-center" style={{ padding: '3rem' }}>
            <p>No cost records found. Add your first cost above!</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount ($)</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCosts
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((cost) => (
                  <motion.tr
                    key={cost.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td>{new Date(cost.date).toLocaleDateString()}</td>
                    <td>{cost.category}</td>
                    <td>{cost.description}</td>
                    <td>${cost.amount.toLocaleString()}</td>
                    <td>{cost.notes || '-'}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => handleEdit(cost)}
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(cost.id)}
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

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Financial Summary</h2>
        </div>
        <div className="grid grid-4">
          <div className="stats-card">
            <div className="stats-number">{costs.length}</div>
            <div className="stats-label">Total Costs</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">${totalSales.toLocaleString()}</div>
            <div className="stats-label">Total Revenue</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">${totalCosts.toLocaleString()}</div>
            <div className="stats-label">Total Expenses</div>
          </div>
          <div className="stats-card">
            <div className="stats-number" style={{ color: profit >= 0 ? 'var(--success)' : 'var(--error)' }}>
              ${profit.toLocaleString()}
            </div>
            <div className="stats-label">Net Profit</div>
          </div>
        </div>
        
        {profit !== 0 && (
          <div className="mt-3 text-center">
            <div className="stats-card">
              <div className="stats-number">
                {totalSales > 0 ? ((profit / totalSales) * 100).toFixed(1) : 0}%
              </div>
              <div className="stats-label">Profit Margin</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceModule;
