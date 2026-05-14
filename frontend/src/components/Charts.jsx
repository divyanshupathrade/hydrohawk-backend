import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

function Charts({ data, dataKey, color }) {
  // Format timestamp for display
  const chartData = data.map(d => {
    const date = new Date(d.timestamp);
    return {
      ...d,
      time: `${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`
    };
  });

  return (
    <ResponsiveContainer width="100%" height="85%">
      <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
        <XAxis 
          dataKey="time" 
          stroke="var(--text-muted)" 
          fontSize={12} 
          tickMargin={10}
        />
        <YAxis 
          stroke="var(--text-muted)" 
          fontSize={12} 
          domain={['auto', 'auto']}
          tickMargin={10}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: 'var(--bg-card)', 
            borderColor: 'var(--border-color)',
            borderRadius: '8px',
            color: 'var(--text-main)'
          }}
          itemStyle={{ color: color }}
        />
        <Line 
          type="monotone" 
          dataKey={dataKey} 
          stroke={color} 
          strokeWidth={3} 
          dot={false}
          activeDot={{ r: 6 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default Charts;
