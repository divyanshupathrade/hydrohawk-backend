import React from 'react';

function MetricCard({ title, value, unit, icon, pulseClass }) {
  return (
    <div className={`metric-card ${pulseClass}`}>
      <div className="metric-title">
        {icon}
        {title}
      </div>
      <div className="metric-value">
        {value}
        {unit && <span className="metric-unit">{unit}</span>}
      </div>
    </div>
  );
}

export default MetricCard;
