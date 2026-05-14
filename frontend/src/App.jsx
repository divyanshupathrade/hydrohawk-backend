import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Droplet, Activity, AlertTriangle, ActivitySquare } from 'lucide-react';
import MetricCard from './components/MetricCard';
import Charts from './components/Charts';
import AlertsPanel from './components/AlertsPanel';
import './index.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [data, setData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [mode, setMode] = useState('Normal');

  const fetchData = async () => {
    try {
      const [dataRes, alertsRes, modeRes] = await Promise.all([
        axios.get(`${API_URL}/data`),
        axios.get(`${API_URL}/alerts`),
        axios.get(`${API_URL}/simulation-mode`)
      ]);
      setData(dataRes.data);
      setAlerts(alertsRes.data);
      setMode(modeRes.data.mode);
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Auto-refresh every 3s
    return () => clearInterval(interval);
  }, []);

  const handleModeChange = async (e) => {
    const newMode = e.target.value;
    try {
      await axios.post(`${API_URL}/simulation-mode`, { mode: newMode });
      setMode(newMode);
    } catch (err) {
      console.error("Error setting mode", err);
    }
  };

  const handleReset = async () => {
    try {
      await axios.post(`${API_URL}/reset`);
      fetchData();
    } catch (err) {
      console.error("Error resetting system", err);
    }
  };

  const latestData = data.length > 0 ? data[data.length - 1] : { flowRate: 0, pressure: 0, waterLoss: 0 };
  const hasHighAlert = alerts.some(a => a.severity === 'High' && (new Date() - new Date(a.timestamp) < 10000));
  const hasMediumAlert = alerts.some(a => a.severity === 'Medium' && (new Date() - new Date(a.timestamp) < 10000));

  let systemStatus = 'Normal';
  let statusClass = '';
  if (hasHighAlert) { systemStatus = 'Critical'; statusClass = 'pulse-high'; }
  else if (hasMediumAlert) { systemStatus = 'Warning'; statusClass = 'pulse-medium'; }

  return (
    <div className="dashboard">
      <header className="header">
        <div className="header-title">
          <h1>HydroHawk 🦅</h1>
          <h2>Detecting Every Leak. Stopping Every Theft.</h2>
        </div>
        <div className="controls">
          <button 
            onClick={handleReset} 
            style={{
              background: 'transparent', 
              color: 'var(--text-muted)', 
              border: '1px solid var(--border-color)', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.5rem', 
              cursor: 'pointer'
            }}>
            Reset Data
          </button>
          <span style={{ color: 'var(--text-muted)', marginLeft: '1rem' }}>Simulation Mode:</span>
          <select value={mode} onChange={handleModeChange}>
            <option value="Normal">Normal</option>
            <option value="Leakage">Leakage</option>
            <option value="Burst">Burst</option>
            <option value="Theft">Theft</option>
          </select>
        </div>
      </header>

      <div className="metrics-grid">
        <MetricCard 
          title="Current Flow Rate" 
          value={latestData.flowRate} 
          unit="L/min" 
          icon={<Droplet size={20} />} 
          pulseClass={latestData.flowRate > 15 ? 'pulse-high' : ''}
        />
        <MetricCard 
          title="Pipeline Pressure" 
          value={latestData.pressure} 
          unit="psi" 
          icon={<Activity size={20} />} 
          pulseClass={latestData.pressure < 30 ? 'pulse-high' : ''}
        />
        <MetricCard 
          title="Water Loss" 
          value={latestData.waterLoss} 
          unit="L/min" 
          icon={<AlertTriangle size={20} />} 
          pulseClass={latestData.waterLoss > 5 ? 'pulse-medium' : ''}
        />
        <MetricCard 
          title="System Status" 
          value={systemStatus} 
          unit="" 
          icon={<ActivitySquare size={20} />} 
          pulseClass={statusClass}
        />
      </div>

      <div className="main-content">
        <div className="charts-section">
          <div className="chart-container">
            <h3 className="chart-title"><Droplet size={20} color="var(--accent-blue)"/> Real-Time Flow Rate</h3>
            <Charts data={data} dataKey="flowRate" color="var(--accent-blue)" />
          </div>
          <div className="chart-container">
            <h3 className="chart-title"><Activity size={20} color="var(--alert-green)"/> Real-Time Pressure</h3>
            <Charts data={data} dataKey="pressure" color="var(--alert-green)" />
          </div>
        </div>
        
        <AlertsPanel alerts={alerts} />
      </div>
    </div>
  );
}

export default App;
