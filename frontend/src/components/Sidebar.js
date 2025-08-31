import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  FaHome, 
  FaBullseye, 
  FaChartLine, 
  FaCalculator, 
  FaFileAlt 
} from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <FaHome /> },
    { path: '/target', label: 'Target', icon: <FaBullseye /> },
    { path: '/sales', label: 'Sales', icon: <FaChartLine /> },
    { path: '/finance', label: 'Finance', icon: <FaCalculator /> },
    { path: '/report', label: 'Report', icon: <FaFileAlt /> }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>BU-Track</h1>
        <p>Business Tracking System</p>
      </div>
      
      <nav>
        <ul className="nav-menu">
          {navItems.map((item) => (
            <li key={item.path} className="nav-item">
              <NavLink
                to={item.path}
                className={({ isActive }) => 
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
