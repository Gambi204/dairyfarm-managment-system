import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge';

const printStyles = `
  @media print {
    body { background: white; }
    .sidebar, .topbar, .no-print { display: none !important; }
    .main-content { margin: 0 !important; padding: 0 !important; width: 100% !important; }
    .card { box-shadow: none !important; border: 1px solid #ccc !important; }
    .print-only { display: block !important; }
  }
  .print-only { display: none; }
`;

const ReportsPage = () => {
  const [cows, setCows] = useState([]);
  const [totalMilkLiters, setTotalMilkLiters] = useState(0);
  const [monthlyMilk, setMonthlyMilk] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  
  const [financials, setFinancials] = useState({
    milkRate: 45, calfSales: 0, feedCosts: 0, vetCosts: 0, laborCosts: 0, utilities: 0, misc: 0
  });

  useEffect(() => {
    api.get('/cows').then(res => setCows(res.data)).catch(console.error);
    api.get('/dashboard/monthly-milk').then(res => setTotalMilkLiters(res.data.totalLiters || 0)).catch(console.error);
    api.get('/milk/monthly-stats').then(res => setMonthlyMilk(res.data)).catch(console.error);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFinancials(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  // --- MILK DATA PROCESSOR ---
  const processedMilkData = monthlyMilk.map((month, index) => {
    const currentTotal = parseFloat(month.total_yield) || 0;
    const days = parseInt(month.days_recorded) || 1;
    const avg = Math.round(currentTotal / days); 
    
    let changeStr = '—';
    let isUp = null;

    if (monthlyMilk[index + 1]) {
        const prevTotal = parseFloat(monthlyMilk[index + 1].total_yield) || 0;
        if (prevTotal > 0) {
            const diff = ((currentTotal - prevTotal) / prevTotal) * 100;
            isUp = diff >= 0;
            changeStr = `${isUp ? '↑' : '↓'} ${Math.abs(diff).toFixed(1)}%`;
        }
    }

    return { month: month.month_label, total: currentTotal.toLocaleString(), avg: `${avg}L`, changeStr, isUp };
  });

  // --- MILK CSV EXPORT ---
  const handleExportMilkCSV = () => {
    if (processedMilkData.length === 0) {
      alert("No data available to export.");
      return;
    }
    const headers = ["Month", "Total (L)", "Avg/Day (L)", "vs Last Month"];
    const rows = processedMilkData.map(r => `${r.month},"${r.total}",${r.avg},${r.changeStr}`);
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `MaziwaFarm_Monthly_Milk_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- COW CSV EXPORT (NEW!) ---
  const handleExportCowCSV = () => {
    if (cows.length === 0) {
      alert("No cow data available to export.");
      return;
    }
    
    const headers = ["Cow ID", "Name", "Status", "Health Score (%)", "Notes"];
    
    const rows = cows.map(c => {
      // Escape quotes and wrap notes in quotes in case they contain commas
      const safeNotes = `"${(c.notes || '').replace(/"/g, '""')}"`;
      return `${c.id},"${c.name}",${c.status},${c.health_score},${safeNotes}`;
    });
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `MaziwaFarm_Herd_Report_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- AUTO CALCULATIONS ---
  const calculatedMilkRevenue = totalMilkLiters * financials.milkRate;
  const totalIncome = calculatedMilkRevenue + financials.calfSales;
  const totalExpenses = financials.feedCosts + financials.vetCosts + financials.laborCosts + financials.utilities + financials.misc;
  const netProfit = totalIncome - totalExpenses;
  const formatKES = (amount) => `KES ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleSaveToLedger = async () => {
    if (!window.confirm("Are you sure you want to permanently save these records to the general ledger?")) return;
    setIsSaving(true);
    
    const transactions = [
      { category: 'Milk Sales', type: 'income', amount: calculatedMilkRevenue },
      { category: 'Calf Sales', type: 'income', amount: financials.calfSales },
      { category: 'Feed & Supplements', type: 'expense', amount: financials.feedCosts },
      { category: 'Veterinary Costs', type: 'expense', amount: financials.vetCosts },
      { category: 'Labour Costs', type: 'expense', amount: financials.laborCosts },
      { category: 'Utilities', type: 'expense', amount: financials.utilities },
      { category: 'Misc. Expenses', type: 'expense', amount: financials.misc }
    ];

    try {
      await api.post('/finances/save-report', { transactions });
      alert("✅ Report successfully saved to the ledger!");
    } catch (error) {
      console.error("Error saving report:", error);
      alert("❌ Failed to save the report.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadPDF = () => {
    const originalTitle = document.title;
    const today = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    document.title = `MaziwaFarm_Financial_Report_${today}`;
    window.print();
    document.title = originalTitle;
  };

  return (
    <div>
      <style>{printStyles}</style>

      <div className="print-only" style={{ textAlign: 'center', marginBottom: 30 }}>
        <h2>MaziwaFarm — Official Financial Report</h2>
        <p>Generated on: {new Date().toLocaleDateString()}</p>
        <hr/>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* LIVE Monthly Milk Production */}
        <div className="card no-print">
          <div className="section-head">
            <div className="section-title">Monthly Milk Production</div>
            <button className="btn btn-outline btn-sm" onClick={handleExportMilkCSV}>↓ Export CSV</button>
          </div>
          
          {processedMilkData.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading milk data...</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {['Month', 'Total (L)', 'Avg/Day', 'vs Last Month'].map(h => <th key={h}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {processedMilkData.map((row, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{row.month}</td>
                      <td>{row.total}</td>
                      <td>{row.avg}</td>
                      <td style={{ 
                        color: row.isUp === true ? 'var(--green-600)' : row.isUp === false ? 'var(--red-400)' : 'inherit',
                        fontWeight: 600
                      }}>
                        {row.changeStr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* INTERACTIVE Financial Summary */}
        <div className="card" id="financial-report-card">
          <div className="section-head">
            <div className="section-title">Interactive Financial Summary</div>
            <div className="section-sub">Total Milk Collected: <strong>{totalMilkLiters.toLocaleString()} Liters</strong></div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h4 style={{ margin: '0', color: 'var(--green-600)', fontSize: 14 }}>Income</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13 }}>Rate per Liter (KES)</span>
              <input type="number" name="milkRate" className="form-input" style={{ width: 100, textAlign: 'right', padding: '4px 8px' }} value={financials.milkRate} onChange={handleInputChange} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Calculated Milk Revenue</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--green-600)' }}>{formatKES(calculatedMilkRevenue)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13 }}>Calf Sales (KES)</span>
              <input type="number" name="calfSales" className="form-input" style={{ width: 100, textAlign: 'right', padding: '4px 8px' }} value={financials.calfSales || ''} onChange={handleInputChange} placeholder="0" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: 'var(--bg)', borderRadius: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Total Income</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--green-600)' }}>{formatKES(totalIncome)}</span>
            </div>

            <h4 style={{ margin: '10px 0 0 0', color: 'var(--red-600)', fontSize: 14 }}>Expenses</h4>
            {['feedCosts', 'vetCosts', 'laborCosts', 'utilities', 'misc'].map((expenseKey) => {
              const labels = { feedCosts: 'Feed & Supplements', vetCosts: 'Veterinary Costs', laborCosts: 'Labour Costs', utilities: 'Utilities', misc: 'Misc. Expenses' };
              return (
                <div key={expenseKey} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13 }}>{labels[expenseKey]}</span>
                  <input type="number" name={expenseKey} className="form-input" style={{ width: 100, textAlign: 'right', padding: '4px 8px' }} value={financials[expenseKey] || ''} onChange={handleInputChange} placeholder="0" />
                </div>
              );
            })}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: 'var(--bg)', borderRadius: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Total Expenses</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--red-600)' }}>{formatKES(totalExpenses)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', marginTop: 4, background: 'var(--primary-bg)', borderRadius: 6, border: '1px solid var(--primary)' }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>NET PROFIT</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary)' }}>{formatKES(netProfit)}</span>
            </div>

            <div className="no-print" style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={handleDownloadPDF}>📄 Download PDF</button>
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSaveToLedger} disabled={isSaving}>{isSaving ? 'Saving...' : '💾 Save to Ledger'}</button>
            </div>
          </div>
        </div>
      </div>

      {/* Per-Cow Production Report */}
      <div className="card no-print">
        <div className="section-head" style={{ marginBottom: 16 }}>
          <div className="section-title">Per-Cow Production Report</div>
          {/* NEW: Attached the cow CSV export function here */}
          <button className="btn btn-outline btn-sm" onClick={handleExportCowCSV}>↓ Download CSV</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {['Cow ID', 'Name', 'Status', 'Health Score', 'Notes'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {cows.map(c => (
                <tr key={c.id}>
                  <td className="td-mono">{c.id}</td>
                  <td className="td-bold">{c.name}</td>
                  <td><Badge type={c.status === 'Healthy' ? 'green' : c.status === 'In Treatment' ? 'red' : 'amber'}>{c.status}</Badge></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div className="progress-bar" style={{ width: 70 }}>
                        <div className="progress-fill pf-green" style={{ width: `${c.health_score}%` }}></div>
                      </div>
                      <span style={{ fontSize: 11 }}>{c.health_score}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;