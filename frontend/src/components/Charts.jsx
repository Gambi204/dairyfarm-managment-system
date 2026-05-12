// frontend/src/components/Charts.jsx
import React from 'react';

export const DonutChart = ({ slices }) => {
  const total = slices.reduce((s, x) => s + x.val, 0);
  let offset = 0;
  const r = 40, cx = 50, cy = 50, circ = 2 * Math.PI * r;
  
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 100 100" width="100" height="100">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth="14" />
        {slices.map((s, i) => {
          const frac = total > 0 ? s.val / total : 0;
          const dash = frac * circ;
          const strokeDashoffset = -offset * circ;
          offset += frac;
          return (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color}
              strokeWidth="14" strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={strokeDashoffset} style={{ transition: 'all .6s' }} />
          );
        })}
        <text x="50" y="53" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">{total}</text>
      </svg>
      <div className="donut-legend">
        {slices.map((s, i) => (
          <div key={i} className="legend-item">
            <div className="legend-dot" style={{ background: s.color }}></div>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{s.label}: </span>
            <strong style={{ fontSize: 12 }}>{s.val}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MiniFinanceChart = ({ data }) => {
  if (!data || data.length === 0) return <div style={{ height: 150 }}>Loading...</div>;

  // Scale the chart based on the highest income month
  const maxInc = Math.max(...data.map(d => parseFloat(d.income) || 0), 1);

  // Helper to format 125000 as "125K" so it fits in the bars
  const formatK = (val) => val >= 1000 ? `${(val / 1000).toFixed(0)}K` : val;

  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', height: '150px', paddingTop: '20px' }}>
      {data.map((d, i) => {
        const inc = parseFloat(d.income) || 0;
        const exp = parseFloat(d.expenses) || 0;
        const profit = inc - exp; 
        
        // The total height of the bar represents the Total Income
        const barHeight = (inc / maxInc) * 100;

        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
            
            {/* Top Label: Total Income */}
            <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--primary)', marginBottom: '4px' }}>
              {inc > 0 ? formatK(inc) : ''}
            </div>
            
            {/* The Stacked Bar */}
            <div style={{ width: '100%', maxWidth: '30px', borderRadius: '3px 3px 0 0', height: `${barHeight}%`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                
               {/* Net Profit Portion (Top - Green) */}
               <div style={{ 
                  height: `${(profit / inc) * 100}%`, background: 'var(--green-400)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  color: '#ffffff', fontSize: '9px', fontWeight: 'bold' 
                }}>
                  {/* We leave this blank to keep it clean, the top label shows total income */}
               </div>

               {/* Expenses Portion (Bottom - Amber) */}
               <div style={{ 
                  height: `${(exp / inc) * 100}%`, background: 'var(--amber-400)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  color: '#78350f', fontSize: '9px', fontWeight: 'bold' 
                }}>
                  {exp > 0 ? formatK(exp) : ''}
               </div>

            </div>
            <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text)', marginTop: '8px' }}>{d.month}</div>
          </div>
        );
      })}
    </div>
  );
};