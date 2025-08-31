import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaBullseye, 
  FaChartLine, 
  FaCalculator, 
  FaFileAlt,
  FaArrowUp,
  FaArrowDown,
  FaDollarSign
} from 'react-icons/fa';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTargets: 0,
    totalSales: 0,
    totalRevenue: 0,
    totalProfit: 0
  });

  // Mock data - in real app, this would come from API
  useEffect(() => {
    setStats({
      totalTargets: 15,
      totalSales: 127,
      totalRevenue: 45600,
      totalProfit: 12300
    });
  }, []);

  const dashboardCards = [
    {
      title: 'Total Targets',
      value: stats.totalTargets,
      icon: <FaBullseye />,
      color: 'var(--accent)',
      link: '/target'
    },
    {
      title: 'Total Sales',
      value: stats.totalSales,
      icon: <FaChartLine />,
      color: 'var(--success)',
      link: '/sales'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: <FaDollarSign />,
      color: 'var(--warning)',
      link: '/finance'
    },
    {
      title: 'Total Profit',
      value: `$${stats.totalProfit.toLocaleString()}`,
      icon: <FaCalculator />,
      color: 'var(--success)',
      link: '/finance'
    }
  ];

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">Dashboard Overview</h1>
          <p>Welcome to BU-Track Business Management System</p>
        </div>
        
        <div className="grid grid-4 mb-3">
          {dashboardCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={card.link} style={{ textDecoration: 'none' }}>
                <div className="stats-card" style={{ cursor: 'pointer' }}>
                  <div style={{ color: card.color, fontSize: '2rem', marginBottom: '1rem' }}>
                    {card.icon}
                  </div>
                  <div className="stats-number">{card.value}</div>
                  <div className="stats-label">{card.title}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="d-flex flex-column gap-2">
            <Link to="/target" className="btn btn-primary">
              <FaBullseye />
              Add New Target
            </Link>
            <Link to="/sales" className="btn btn-secondary">
              <FaChartLine />
              Record Daily Sales
            </Link>
            <Link to="/finance" className="btn btn-success">
              <FaCalculator />
              Update Finance Data
            </Link>
            <Link to="/report" className="btn btn-warning">
              <FaFileAlt />
              Generate Report
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
          </div>
          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-center gap-2">
              <FaArrowUp style={{ color: 'var(--success)' }} />
              <span>New target added: Product A - $5000</span>
            </div>
            <div className="d-flex align-center gap-2">
              <FaArrowDown style={{ color: 'var(--warning)' }} />
              <span>Daily sales recorded: 15 units</span>
            </div>
            <div className="d-flex align-center gap-2">
              <FaDollarSign style={{ color: 'var(--accent)' }} />
              <span>Revenue updated: $2,500 today</span>
            </div>
            <div className="d-flex align-center gap-2">
              <FaFileAlt style={{ color: 'var(--secondary)' }} />
              <span>Monthly report generated</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">System Status</h2>
        </div>
        <div className="grid grid-3">
          <div className="text-center">
            <div style={{ color: 'var(--success)', fontSize: '3rem', marginBottom: '1rem' }}>
              ✓
            </div>
            <h3>Target Module</h3>
            <p>Active and running</p>
          </div>
          <div className="text-center">
            <div style={{ color: 'var(--success)', fontSize: '3rem', marginBottom: '1rem' }}>
              ✓
            </div>
            <h3>Sales Module</h3>
            <p>Active and running</p>
          </div>
          <div className="text-center">
            <div style={{ color: 'var(--success)', fontSize: '3rem', marginBottom: '1rem' }}>
              ✓
            </div>
            <h3>Finance Module</h3>
            <p>Active and running</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
