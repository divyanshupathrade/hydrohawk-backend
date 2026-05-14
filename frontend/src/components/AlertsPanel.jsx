import React from 'react';
import { AlertTriangle, Info, AlertCircle } from 'lucide-react';

function AlertsPanel({ alerts }) {
  return (
    <div className="alerts-panel">
      <h3 className="chart-title" style={{ marginBottom: '0.5rem' }}>
        <AlertTriangle size={20} color="var(--alert-yellow)"/> Recent Alerts
      </h3>
      {alerts.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>
          No alerts detected. System operating normally.
        </div>
      ) : (
        alerts.map(alert => {
          let alertClass = 'alert-low';
          let Icon = Info;
          let color = 'var(--accent-blue)';

          if (alert.severity === 'High') {
            alertClass = 'alert-high';
            Icon = AlertCircle;
            color = 'var(--alert-red)';
          } else if (alert.severity === 'Medium') {
            alertClass = 'alert-medium';
            Icon = AlertTriangle;
            color = 'var(--alert-yellow)';
          }

          const date = new Date(alert.timestamp);
          const timeString = `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;

          return (
            <div key={alert.id} className={`alert-item ${alertClass}`}>
              <div className="alert-header">
                <span className="alert-type" style={{ color }}>
                  <Icon size={16} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }}/>
                  {alert.type}
                </span>
                <span className="alert-time">{timeString}</span>
              </div>
              <div className="alert-message">{alert.message}</div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default AlertsPanel;
