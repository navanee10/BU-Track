const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all sales with product details and calculated values
router.get('/', protect, async (req, res) => {
  try {
    const [sales] = await pool.execute(`
      SELECT 
        s.id,
        s.quantity,
        s.sale_date,
        s.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (s.quantity * p.price) as total_sale_value,
        (s.quantity * p.cost) as total_cost,
        (s.quantity * p.price - s.quantity * p.cost) as profit
      FROM sales s
      JOIN products p ON s.product_id = p.id
      ORDER BY s.sale_date DESC
    `);

    res.json({
      success: true,
      data: sales
    });
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get sales by date range
router.get('/date-range', protect, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Start date and end date are required' 
      });
    }

    const [sales] = await pool.execute(`
      SELECT 
        s.id,
        s.quantity,
        s.sale_date,
        s.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (s.quantity * p.price) as total_sale_value,
        (s.quantity * p.cost) as total_cost,
        (s.quantity * p.price - s.quantity * p.cost) as profit
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.sale_date BETWEEN ? AND ?
      ORDER BY s.sale_date DESC
    `, [start_date, end_date]);

    res.json({
      success: true,
      data: sales
    });
  } catch (error) {
    console.error('Get sales by date range error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get single sale
router.get('/:id', protect, async (req, res) => {
  try {
    const [sales] = await pool.execute(`
      SELECT 
        s.id,
        s.quantity,
        s.sale_date,
        s.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (s.quantity * p.price) as total_sale_value,
        (s.quantity * p.cost) as total_cost,
        (s.quantity * p.price - s.quantity * p.cost) as profit
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.id = ?
    `, [req.params.id]);

    if (sales.length === 0) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    res.json({
      success: true,
      data: sales[0]
    });
  } catch (error) {
    console.error('Get sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create sale
router.post('/', protect, [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('sale_date').isDate().withMessage('Valid sale date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { product_id, quantity, sale_date } = req.body;

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [product_id]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const [result] = await pool.execute(
      'INSERT INTO sales (product_id, quantity, sale_date) VALUES (?, ?, ?)',
      [product_id, quantity, sale_date]
    );

    const [newSale] = await pool.execute(`
      SELECT 
        s.id,
        s.quantity,
        s.sale_date,
        s.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (s.quantity * p.price) as total_sale_value,
        (s.quantity * p.cost) as total_cost,
        (s.quantity * p.price - s.quantity * p.cost) as profit
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Sale recorded successfully',
      data: newSale[0]
    });
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update sale
router.put('/:id', protect, [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('sale_date').isDate().withMessage('Valid sale date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { product_id, quantity, sale_date } = req.body;
    const saleId = req.params.id;

    // Check if sale exists
    const [existingSales] = await pool.execute(
      'SELECT * FROM sales WHERE id = ?',
      [saleId]
    );

    if (existingSales.length === 0) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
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
      'UPDATE sales SET product_id = ?, quantity = ?, sale_date = ? WHERE id = ?',
      [product_id, quantity, sale_date, saleId]
    );

    const [updatedSale] = await pool.execute(`
      SELECT 
        s.id,
        s.quantity,
        s.sale_date,
        s.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price,
        p.cost,
        (s.quantity * p.price) as total_sale_value,
        (s.quantity * p.cost) as total_cost,
        (s.quantity * p.price - s.quantity * p.cost) as profit
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.id = ?
    `, [saleId]);

    res.json({
      success: true,
      message: 'Sale updated successfully',
      data: updatedSale[0]
    });
  } catch (error) {
    console.error('Update sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete sale
router.delete('/:id', protect, async (req, res) => {
  try {
    const saleId = req.params.id;

    // Check if sale exists
    const [existingSales] = await pool.execute(
      'SELECT * FROM sales WHERE id = ?',
      [saleId]
    );

    if (existingSales.length === 0) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    await pool.execute('DELETE FROM sales WHERE id = ?', [saleId]);

    res.json({
      success: true,
      message: 'Sale deleted successfully'
    });
  } catch (error) {
    console.error('Delete sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get daily sales summary
router.get('/summary/daily', protect, async (req, res) => {
  try {
    const [summary] = await pool.execute(`
      SELECT 
        s.sale_date,
        SUM(s.quantity) as total_quantity,
        SUM(s.quantity * p.price) as total_sales,
        SUM(s.quantity * p.cost) as total_cost,
        SUM(s.quantity * p.price - s.quantity * p.cost) as total_profit,
        COUNT(s.id) as number_of_sales
      FROM sales s
      JOIN products p ON s.product_id = p.id
      GROUP BY s.sale_date
      ORDER BY s.sale_date DESC
    `);

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Get daily sales summary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get total sales summary
router.get('/summary/total', protect, async (req, res) => {
  try {
    const [summary] = await pool.execute(`
      SELECT 
        SUM(s.quantity) as total_quantity_sold,
        SUM(s.quantity * p.price) as total_sales_value,
        SUM(s.quantity * p.cost) as total_cost_value,
        SUM(s.quantity * p.price - s.quantity * p.cost) as total_profit,
        COUNT(s.id) as total_number_of_sales
      FROM sales s
      JOIN products p ON s.product_id = p.id
    `);

    res.json({
      success: true,
      data: summary[0]
    });
  } catch (error) {
    console.error('Get total sales summary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
