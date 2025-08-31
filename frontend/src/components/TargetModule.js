import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaTrash, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';

const TargetModule = () => {
  const [targets, setTargets] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    productName: '',
    price: '',
    targetQuantity: ''
  });

  // Load targets from localStorage on component mount
  useEffect(() => {
    const savedTargets = localStorage.getItem('targets');
    if (savedTargets) {
      setTargets(JSON.parse(savedTargets));
    }
  }, []);

  // Save targets to localStorage whenever targets change
  useEffect(() => {
    localStorage.setItem('targets', JSON.stringify(targets));
  }, [targets]);

  const calculateTotalValue = () => {
    return targets.reduce((total, target) => {
      return total + (target.price * target.targetQuantity);
    }, 0);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.productName || !formData.price || !formData.targetQuantity) {
      toast.error('Please fill in all fields');
      return;
    }

    const newTarget = {
      id: Date.now(),
      productName: formData.productName,
      price: parseFloat(formData.price),
      targetQuantity: parseInt(formData.targetQuantity),
      totalValue: parseFloat(formData.price) * parseInt(formData.targetQuantity),
      createdAt: new Date().toISOString()
    };

    setTargets(prev => [...prev, newTarget]);
    setFormData({ productName: '', price: '', targetQuantity: '' });
    toast.success('Target added successfully!');
  };

  const handleEdit = (target) => {
    setEditingId(target.id);
    setFormData({
      productName: target.productName,
      price: target.price.toString(),
      targetQuantity: target.targetQuantity.toString()
    });
  };

  const handleUpdate = () => {
    if (!formData.productName || !formData.price || !formData.targetQuantity) {
      toast.error('Please fill in all fields');
      return;
    }

    setTargets(prev => prev.map(target => 
      target.id === editingId 
        ? {
            ...target,
            productName: formData.productName,
            price: parseFloat(formData.price),
            targetQuantity: parseInt(formData.targetQuantity),
            totalValue: parseFloat(formData.price) * parseInt(formData.targetQuantity),
            updatedAt: new Date().toISOString()
          }
        : target
    ));

    setEditingId(null);
    setFormData({ productName: '', price: '', targetQuantity: '' });
    toast.success('Target updated successfully!');
  };

  const handleDelete = (id) => {
    setTargets(prev => prev.filter(target => target.id !== id));
    toast.success('Target deleted successfully!');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ productName: '', price: '', targetQuantity: '' });
  };

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Target Management</h1>
          <div className="stats-card">
            <div className="stats-number">${calculateTotalValue().toLocaleString()}</div>
            <div className="stats-label">Total Target Value</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mb-3">
          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label">Product/Service Name</label>
              <input
                type="text"
                name="productName"
                value={formData.productName}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter product or service name"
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
              <label className="form-label">Target Quantity</label>
              <input
                type="number"
                name="targetQuantity"
                value={formData.targetQuantity}
                onChange={handleInputChange}
                className="form-input"
                placeholder="0"
                min="0"
              />
            </div>
          </div>
          
          <div className="d-flex gap-2">
            {editingId ? (
              <>
                <button type="button" onClick={handleUpdate} className="btn btn-success">
                  <FaSave />
                  Update Target
                </button>
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                  <FaTimes />
                  Cancel
                </button>
              </>
            ) : (
              <button type="submit" className="btn btn-primary">
                <FaPlus />
                Add Target
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Target List</h2>
          <span className="stats-label">{targets.length} targets</span>
        </div>

        {targets.length === 0 ? (
          <div className="text-center" style={{ padding: '3rem' }}>
            <p>No targets added yet. Add your first target above!</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Product/Service</th>
                  <th>Price ($)</th>
                  <th>Target Quantity</th>
                  <th>Total Value ($)</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {targets.map((target) => (
                  <motion.tr
                    key={target.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td>{target.productName}</td>
                    <td>${target.price.toFixed(2)}</td>
                    <td>{target.targetQuantity}</td>
                    <td>${target.totalValue.toLocaleString()}</td>
                    <td>{new Date(target.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => handleEdit(target)}
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(target.id)}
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

      {targets.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Target Summary</h2>
          </div>
          <div className="grid grid-3">
            <div className="stats-card">
              <div className="stats-number">{targets.length}</div>
              <div className="stats-label">Total Targets</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">
                {targets.reduce((sum, target) => sum + target.targetQuantity, 0)}
              </div>
              <div className="stats-label">Total Quantity</div>
            </div>
            <div className="stats-card">
              <div className="stats-number">${calculateTotalValue().toLocaleString()}</div>
              <div className="stats-label">Total Value</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TargetModule;
