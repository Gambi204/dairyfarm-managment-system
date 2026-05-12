import React from 'react';

const BarChart = ({ data, height = 180 }) => {
  if (!data || data.length === 0) {
    return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No milk data for this week.</div>;
  }

  // Safely parse decimals and find the highest producing day to scale the chart
  const max = Math.max(...data.map(d => (parseFloat(d.am) || 0) + (parseFloat(d.pm) || 0)), 1);

  return (
    <div className="bar-chart" style={{ height, display: 'flex', alignItems: 'flex-end', gap: '12px', paddingTop: '20px' }}>
      {data.map((d, i) => {
        const amVal = parseFloat(d.am) || 0;
        const pmVal = parseFloat(d.pm) || 0;
        const total = amVal + pmVal;
        const barHeight = (total / max) * 100; // Percentage of the container
        
        return (
          <div key={i} className="bar-col" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            {/* Top Label: Total Yield */}
            <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--primary)', marginBottom: '4px' }}>
              {total > 0 ? `${total.toFixed(1)}L` : ''}
            </div>
            
            {/* The Stacked Bar */}
            <div style={{ width: '100%', maxWidth: '40px', borderRadius: '4px 4px 0 0', height: `${barHeight}%`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              
              {/* PM Portion (Top - Light Green) */}
              <div style={{ 
                height: `${(pmVal / total) * 100}%`, background: 'var(--green-200)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                color: '#064e3b', fontSize: '9px', fontWeight: 'bold' 
              }}>
                {pmVal > 0 ? pmVal.toFixed(1) : ''}
              </div>

              {/* AM Portion (Bottom - Dark Green) */}
              <div style={{ 
                height: `${(amVal / total) * 100}%`, background: 'var(--green-400)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                color: '#ffffff', fontSize: '9px', fontWeight: 'bold' 
              }}>
                {amVal > 0 ? amVal.toFixed(1) : ''}
              </div>

            </div>
            <div className="bar-label" style={{ marginTop: '8px', fontWeight: 500 }}>{d.day}</div>
          </div>
        );
      })}
    </div>
  );
};

export default BarChart;