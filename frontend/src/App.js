import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import './App.css';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TargetModule from './components/TargetModule';
import SalesModule from './components/SalesModule';
import FinanceModule from './components/FinanceModule';
import ReportModule from './components/ReportModule';

function App() {
  return (
    <Router>
      <div className="App">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#272757',
              color: '#fff',
            },
          }}
        />
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/target" element={<TargetModule />} />
              <Route path="/sales" element={<SalesModule />} />
              <Route path="/finance" element={<FinanceModule />} />
              <Route path="/report" element={<ReportModule />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
