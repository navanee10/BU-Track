const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all targets with product details and calculated total value
router.get('/', protect, async (req, res) => {
  try {
    const [targets] = await pool.execute(`
      SELECT 
        t.id,
        t.target_quantity,
        t.target_date,
        t.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (t.target_quantity * p.price) as total_value,
        (t.target_quantity * p.cost) as total_cost,
        (t.target_quantity * p.price - t.target_quantity * p.cost) as expected_profit
      FROM targets t
      JOIN products p ON t.product_id = p.id
      ORDER BY t.target_date DESC
    `);

    res.json({
      success: true,
      data: targets
    });
  } catch (error) {
    console.error('Get targets error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get single target
router.get('/:id', protect, async (req, res) => {
  try {
    const [targets] = await pool.execute(`
      SELECT 
        t.id,
        t.target_quantity,
        t.target_date,
        t.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (t.target_quantity * p.price) as total_value,
        (t.target_quantity * p.cost) as total_cost,
        (t.target_quantity * p.price - t.target_quantity * p.cost) as expected_profit
      FROM targets t
      JOIN products p ON t.product_id = p.id
      WHERE t.id = ?
    `, [req.params.id]);

    if (targets.length === 0) {
      return res.status(404).json({ success: false, message: 'Target not found' });
    }

    res.json({
      success: true,
      data: targets[0]
    });
  } catch (error) {
    console.error('Get target error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create target
router.post('/', protect, [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('target_quantity').isInt({ min: 1 }).withMessage('Target quantity must be at least 1'),
  body('target_date').isDate().withMessage('Valid target date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { product_id, target_quantity, target_date } = req.body;

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [product_id]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const [result] = await pool.execute(
      'INSERT INTO targets (product_id, target_quantity, target_date) VALUES (?, ?, ?)',
      [product_id, target_quantity, target_date]
    );

    const [newTarget] = await pool.execute(`
      SELECT 
        t.id,
        t.target_quantity,
        t.target_date,
        t.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (t.target_quantity * p.price) as total_value,
        (t.target_quantity * p.cost) as total_cost,
        (t.target_quantity * p.price - t.target_quantity * p.cost) as expected_profit
      FROM targets t
      JOIN products p ON t.product_id = p.id
      WHERE t.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Target created successfully',
      data: newTarget[0]
    });
  } catch (error) {
    console.error('Create target error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update target
router.put('/:id', protect, [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('target_quantity').isInt({ min: 1 }).withMessage('Target quantity must be at least 1'),
  body('target_date').isDate().withMessage('Valid target date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { product_id, target_quantity, target_date } = req.body;
    const targetId = req.params.id;

    // Check if target exists
    const [existingTargets] = await pool.execute(
      'SELECT * FROM targets WHERE id = ?',
      [targetId]
    );

    if (existingTargets.length === 0) {
      return res.status(404).json({ success: false, message: 'Target not found' });
    }

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [product_id]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await pool.execute(
      'UPDATE targets SET product_id = ?, target_quantity = ?, target_date = ? WHERE id = ?',
      [product_id, target_quantity, target_date, targetId]
    );

    const [updatedTarget] = await pool.execute(`
      SELECT 
        t.id,
        t.target_quantity,
        t.target_date,
        t.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (t.target_quantity * p.price) as total_value,
        (t.target_quantity * p.cost) as total_cost,
        (t.target_quantity * p.price - t.target_quantity * p.cost) as expected_profit
      FROM targets t
      JOIN products p ON t.product_id = p.id
      WHERE t.id = ?
    `, [targetId]);

    res.json({
      success: true,
      message: 'Target updated successfully',
      data: updatedTarget[0]
    });
  } catch (error) {
    console.error('Update target error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete target
router.delete('/:id', protect, async (req, res) => {
  try {
    const targetId = req.params.id;

    // Check if target exists
    const [existingTargets] = await pool.execute(
      'SELECT * FROM targets WHERE id = ?',
      [targetId]
    );

    if (existingTargets.length === 0) {
      return res.status(404).json({ success: false, message: 'Target not found' });
    }

    await pool.execute('DELETE FROM targets WHERE id = ?', [targetId]);

    res.json({
      success: true,
      message: 'Target deleted successfully'
    });
  } catch (error) {
    console.error('Delete target error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get total value summary
router.get('/summary/total-value', protect, async (req, res) => {
  try {
    const [summary] = await pool.execute(`
      SELECT 
        SUM(t.target_quantity * p.price) as total_target_value,
        SUM(t.target_quantity * p.cost) as total_target_cost,
        SUM(t.target_quantity * p.price - t.target_quantity * p.cost) as total_expected_profit,
        COUNT(t.id) as total_targets
      FROM targets t
      JOIN products p ON t.product_id = p.id
    `);

    res.json({
      success: true,
      data: summary[0]
    });
  } catch (error) {
    console.error('Get target summary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
