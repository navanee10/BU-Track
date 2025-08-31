import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaDownload, 
  FaFileCsv, 
  FaFilePdf, 
  FaFilter, 
  FaChartBar,
  FaCalendarAlt,
  FaDollarSign,
  FaBullseye,
  FaChartLine
} from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';
import toast from 'react-hot-toast';

const ReportModule = () => {
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    product: '',
    category: ''
  });
  const [reportData, setReportData] = useState({
    targets: [],
    sales: [],
    costs: []
  });

  // Load data from localStorage
  useEffect(() => {
    const targets = JSON.parse(localStorage.getItem('targets') || '[]');
    const sales = JSON.parse(localStorage.getItem('sales') || '[]');
    const costs = JSON.parse(localStorage.getItem('costs') || '[]');
    
    setReportData({ targets, sales, costs });
  }, []);

  const getFilteredData = () => {
    let filteredSales = [...reportData.sales];
    let filteredCosts = [...reportData.costs];
    let filteredTargets = [...reportData.targets];

    if (filters.startDate) {
      filteredSales = filteredSales.filter(sale => new Date(sale.date) >= filters.startDate);
      filteredCosts = filteredCosts.filter(cost => new Date(cost.date) >= filters.startDate);
    }

    if (filters.endDate) {
      filteredSales = filteredSales.filter(sale => new Date(sale.date) <= filters.endDate);
      filteredCosts = filteredCosts.filter(cost => new Date(cost.date) <= filters.endDate);
    }

    if (filters.product) {
      filteredSales = filteredSales.filter(sale => 
        sale.productName.toLowerCase().includes(filters.product.toLowerCase())
      );
      filteredTargets = filteredTargets.filter(target => 
        target.productName.toLowerCase().includes(filters.product.toLowerCase())
      );
    }

    if (filters.category) {
      filteredCosts = filteredCosts.filter(cost => 
        cost.category.toLowerCase().includes(filters.category.toLowerCase())
      );
    }

    return { filteredSales, filteredCosts, filteredTargets };
  };

  const calculateMetrics = () => {
    const { filteredSales, filteredCosts, filteredTargets } = getFilteredData();
    
    const totalSales = filteredSales.reduce((sum, sale) => sum + (sale.quantity * sale.price), 0);
    const totalCosts = filteredCosts.reduce((sum, cost) => sum + cost.amount, 0);
    const totalTargets = filteredTargets.reduce((sum, target) => sum + (target.price * target.targetQuantity), 0);
    const profit = totalSales - totalCosts;
    const profitMargin = totalSales > 0 ? (profit / totalSales) * 100 : 0;

    return {
      totalSales,
      totalCosts,
      totalTargets,
      profit,
      profitMargin,
      salesCount: filteredSales.length,
      costsCount: filteredCosts.length,
      targetsCount: filteredTargets.length
    };
  };

  const generateChartData = () => {
    const { filteredSales, filteredCosts } = getFilteredData();
    
    // Sales by product
    const salesByProduct = filteredSales.reduce((acc, sale) => {
      if (!acc[sale.productName]) {
        acc[sale.productName] = 0;
      }
      acc[sale.productName] += sale.quantity * sale.price;
      return acc;
    }, {});

    // Costs by category
    const costsByCategory = filteredCosts.reduce((acc, cost) => {
      if (!acc[cost.category]) {
        acc[cost.category] = 0;
      }
      acc[cost.category] += cost.amount;
      return acc;
    }, {});

    // Monthly data
    const monthlyData = {};
    [...filteredSales, ...filteredCosts].forEach(item => {
      const month = new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { sales: 0, costs: 0 };
      }
      if ('quantity' in item) {
        monthlyData[month].sales += item.quantity * item.price;
      } else {
        monthlyData[month].costs += item.amount;
      }
    });

    return {
      salesByProduct: Object.entries(salesByProduct).map(([name, value]) => ({ name, value })),
      costsByCategory: Object.entries(costsByCategory).map(([name, value]) => ({ name, value })),
      monthlyData: Object.entries(monthlyData).map(([month, data]) => ({ 
        month, 
        sales: data.sales, 
        costs: data.costs,
        profit: data.sales - data.costs
      }))
    };
  };

  const exportToCSV = () => {
    const { filteredSales, filteredCosts, filteredTargets } = getFilteredData();
    const metrics = calculateMetrics();
    
    // Prepare data for CSV
    const csvData = [
      // Summary
      ['BU-Track Report Summary'],
      ['Generated on:', new Date().toLocaleString()],
      [''],
      ['Financial Summary'],
      ['Total Sales', `$${metrics.totalSales.toLocaleString()}`],
      ['Total Costs', `$${metrics.totalCosts.toLocaleString()}`],
      ['Total Profit', `$${metrics.profit.toLocaleString()}`],
      ['Profit Margin', `${metrics.profitMargin.toFixed(1)}%`],
      [''],
      
      // Sales Data
      ['Sales Records'],
      ['Date', 'Product', 'Quantity', 'Price', 'Total Value', 'Notes'],
      ...filteredSales.map(sale => [
        new Date(sale.date).toLocaleDateString(),
        sale.productName,
        sale.quantity,
        `$${sale.price}`,
        `$${sale.totalValue}`,
        sale.notes || ''
      ]),
      [''],
      
      // Costs Data
      ['Cost Records'],
      ['Date', 'Category', 'Description', 'Amount', 'Notes'],
      ...filteredCosts.map(cost => [
        new Date(cost.date).toLocaleDateString(),
        cost.category,
        cost.description,
        `$${cost.amount}`,
        cost.notes || ''
      ]),
      [''],
      
      // Targets Data
      ['Target Records'],
      ['Product', 'Price', 'Target Quantity', 'Total Value'],
      ...filteredTargets.map(target => [
        target.productName,
        `$${target.price}`,
        target.targetQuantity,
        `$${target.totalValue}`
      ])
    ];

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `bu-track-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('CSV report downloaded successfully!');
  };

  const exportToPDF = () => {
    const { filteredSales, filteredCosts, filteredTargets } = getFilteredData();
    const metrics = calculateMetrics();
    
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('BU-Track Business Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);
    
    // Summary
    doc.setFontSize(16);
    doc.text('Financial Summary', 20, 50);
    
    doc.setFontSize(12);
    doc.text(`Total Sales: $${metrics.totalSales.toLocaleString()}`, 20, 60);
    doc.text(`Total Costs: $${metrics.totalCosts.toLocaleString()}`, 20, 70);
    doc.text(`Total Profit: $${metrics.profit.toLocaleString()}`, 20, 80);
    doc.text(`Profit Margin: ${metrics.profitMargin.toFixed(1)}%`, 20, 90);
    
    // Sales table
    if (filteredSales.length > 0) {
      doc.addPage();
      doc.setFontSize(16);
      doc.text('Sales Records', 20, 20);
      
      const salesTableData = filteredSales.map(sale => [
        new Date(sale.date).toLocaleDateString(),
        sale.productName,
        sale.quantity.toString(),
        `$${sale.price}`,
        `$${sale.totalValue}`
      ]);
      
      doc.autoTable({
        startY: 30,
        head: [['Date', 'Product', 'Quantity', 'Price', 'Total Value']],
        body: salesTableData,
      });
    }
    
    // Costs table
    if (filteredCosts.length > 0) {
      doc.addPage();
      doc.setFontSize(16);
      doc.text('Cost Records', 20, 20);
      
      const costsTableData = filteredCosts.map(cost => [
        new Date(cost.date).toLocaleDateString(),
        cost.category,
        cost.description,
        `$${cost.amount}`
      ]);
      
      doc.autoTable({
        startY: 30,
        head: [['Date', 'Category', 'Description', 'Amount']],
        body: costsTableData,
      });
    }
    
    // Save PDF
    doc.save(`bu-track-report-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF report downloaded successfully!');
  };

  const metrics = calculateMetrics();
  const chartData = generateChartData();

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Business Reports</h1>
          <div className="d-flex gap-2">
            <button onClick={exportToCSV} className="btn btn-success">
              <FaFileCsv />
              Export CSV
            </button>
            <button onClick={exportToPDF} className="btn btn-warning">
              <FaFilePdf />
              Export PDF
            </button>
          </div>
        </div>

        <div className="grid grid-4 mb-3">
          <div className="stats-card">
            <div className="stats-number">${metrics.totalSales.toLocaleString()}</div>
            <div className="stats-label">Total Sales</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">${metrics.totalCosts.toLocaleString()}</div>
            <div className="stats-label">Total Costs</div>
          </div>
          <div className="stats-card">
            <div className="stats-number" style={{ color: metrics.profit >= 0 ? 'var(--success)' : 'var(--error)' }}>
              ${metrics.profit.toLocaleString()}
            </div>
            <div className="stats-label">Net Profit</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{metrics.profitMargin.toFixed(1)}%</div>
            <div className="stats-label">Profit Margin</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Filters</h2>
          <button 
            onClick={() => setFilters({ startDate: null, endDate: null, product: '', category: '' })} 
            className="btn btn-secondary"
          >
            Clear Filters
          </button>
        </div>
        
        <div className="grid grid-4">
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
            <label className="form-label">Product</label>
            <input
              type="text"
              value={filters.product}
              onChange={(e) => setFilters(prev => ({ ...prev, product: e.target.value }))}
              className="form-input"
              placeholder="Filter by product"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input
              type="text"
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="form-input"
              placeholder="Filter by category"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Sales by Product</h3>
          </div>
          {chartData.salesByProduct.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.salesByProduct}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.salesByProduct.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center" style={{ padding: '2rem' }}>
              <p>No sales data available</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Costs by Category</h3>
          </div>
          {chartData.costsByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.costsByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.costsByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center" style={{ padding: '2rem' }}>
              <p>No cost data available</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Monthly Performance</h3>
        </div>
        {chartData.monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              <Legend />
              <Bar dataKey="sales" fill="#8884d8" name="Sales" />
              <Bar dataKey="costs" fill="#82ca9d" name="Costs" />
              <Bar dataKey="profit" fill="#ffc658" name="Profit" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center" style={{ padding: '2rem' }}>
            <p>No monthly data available</p>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Data Summary</h2>
        </div>
        <div className="grid grid-3">
          <div className="stats-card">
            <div className="stats-number">{metrics.salesCount}</div>
            <div className="stats-label">Sales Records</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{metrics.costsCount}</div>
            <div className="stats-label">Cost Records</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{metrics.targetsCount}</div>
            <div className="stats-label">Target Records</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportModule;
