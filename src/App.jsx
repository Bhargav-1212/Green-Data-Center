import React, { useState } from 'react';
import './index.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages
import Dashboard from './pages/Dashboard';
import LiveServerMonitor from './pages/LiveServerMonitor';
import TemperatureForecast from './pages/TemperatureForecast';
import AnomalyDetection from './pages/AnomalyDetection';
import PredictiveMaintenance from './pages/PredictiveMaintenance';
import AIOptimization from './pages/AIOptimization';
import EnergyAnalytics from './pages/EnergyAnalytics';
import SustainabilityReport from './pages/SustainabilityReport';
import Settings from './pages/Settings';
import ApprovalModal from './components/ApprovalModal';

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');

    const renderContent = () => {
        switch (activeTab) {
            case 'Dashboard': return <Dashboard />;
            case 'Live Server Monitor': return <LiveServerMonitor />;
            case 'Temperature Forecast': return <TemperatureForecast />;
            case 'Anomaly Detection': return <AnomalyDetection />;
            case 'Predictive Maintenance': return <PredictiveMaintenance />;
            case 'AI Optimization': return <AIOptimization />;
            case 'Energy Analytics': return <EnergyAnalytics />;
            case 'Sustainability Report': return <SustainabilityReport />;
            case 'Settings': return <Settings />;
            default: return <Dashboard />;
        }
    };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-content">
        <Header />
        {renderContent()}
      </div>
      <ApprovalModal />
    </div>
  );
}

export default App;
