import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge';
import BarChart from '../components/BarChart';
import { DonutChart, MiniFinanceChart } from '../components/Charts';

const ManagerDashboard = ({ setPage, setModal }) => {
  const [stats, setStats] = useState({ totalCows: 0, milkToday: 0, sickCows: 0, checkupCows: 0 });
  const [liveStats, setLiveStats] = useState(null); // Holds the new Tasks, Revenue, and Chart data
  const [weeklyMilk, setWeeklyMilk] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch ALL dashboard data simultaneously, including the new /dashboard/stats endpoint
        const [statsRes, liveStatsRes, milkRes, alertsRes] = await Promise.all([
          api.get('/dashboard/manager'), // Your existing cow/milk stats
          api.get('/dashboard/stats'),   // The NEW controller for Revenue, Tasks, and Finances
          api.get('/milk/weekly'),
          api.get('/alerts')
        ]);
        
        setStats(statsRes.data);
        setLiveStats(liveStatsRes.data);
        setWeeklyMilk(milkRes.data);
        setAlerts(alertsRes.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching live dashboard data:", error);
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (isLoading || !liveStats) return <div style={{ padding: '24px' }}>Loading live farm data...</div>;

  const healthyCount = stats.totalCows - stats.sickCows - (stats.checkupCows || 0);

  // Safely extract chart data for the Net Profit calculations
  const finances = liveStats.chartData || [];
  const currentMonthData = finances.length > 0 ? finances[finances.length - 1] : { income: 0, expenses: 0 };
  const netProfit = currentMonthData.income - currentMonthData.expenses;

  return (
    <div>
      {/* Metrics Grid */}
      <div className="metric-grid">
        <div className="metric-card mc-green">
          <div className="metric-icon">🐄</div>
          <div className="metric-label">Total Herd</div>
          <div className="metric-value">{stats.totalCows}</div>
          <div className="metric-change change-up">↑ Live Data</div>
        </div>

        <div className="metric-card mc-blue">
          <div className="metric-icon">🥛</div>
          <div className="metric-label">Milk Today</div>
          <div className="metric-value">{stats.milkToday}L</div>
          <div className="metric-change change-up">↑ Live Data</div>
        </div>

        <div className="metric-card mc-red">
          <div className="metric-icon">🩺</div>
          <div className="metric-label">Sick Animals</div>
          <div className="metric-value">{stats.sickCows}</div>
          <div className="metric-sub">Live Data</div>
        </div>

        {/* LIVE REVENUE CARD */}
        <div className="metric-card mc-amber">
          <div className="metric-icon">💰</div>
          <div className="metric-label">Monthly Revenue</div>
          <div className="metric-value">
            {liveStats.revenue.current > 0 ? `${(liveStats.revenue.current / 1000).toFixed(1)}K` : '0K'}
          </div>
          <div className={`metric-change ${liveStats.revenue.changePercentage >= 0 ? 'change-up' : 'change-down'}`} style={{ color: liveStats.revenue.changePercentage >= 0 ? 'var(--green-600)' : 'var(--red-600)' }}>
            {liveStats.revenue.changePercentage >= 0 ? '↑' : '↓'} {Math.abs(liveStats.revenue.changePercentage)}% vs Last Month
          </div>
        </div>

        {/* LIVE TASKS CARD */}
        <div className="metric-card mc-teal">
          <div className="metric-icon">✓</div>
          <div className="metric-label">Average Tasks Done Today by all Workers</div>
          <div className="metric-value">{liveStats.tasks.completed}/{liveStats.tasks.total}</div>
          <div className="metric-sub">{liveStats.tasks.total - liveStats.tasks.completed} pending</div>
        </div>
      </div>

      {/* Row 1: Charts */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Milk Chart */}
        <div className="card">
          <div className="section-head">
            <div>
              <div className="section-title">Weekly Milk Production</div>
              <div className="section-sub">AM + PM sessions in litres</div>
            </div>
            <Badge type="green">This Week</Badge>
          </div>
          <BarChart data={weeklyMilk} height={180} />
          <div style={{ display: 'flex', gap: 16, marginTop: 16, justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--green-400)' }}></div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>AM Yield</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--green-200)' }}></div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>PM Yield</span>
            </div>
          </div>
        </div>

        {/* LIVE Finance Chart */}
        <div className="card">
          <div className="section-head">
            <div>
              <div className="section-title">Income vs Expenses</div>
              <div className="section-sub">Last 6 months (KES)</div>
            </div>
          </div>
          <MiniFinanceChart data={finances} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Net Profit (Current Month)</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: netProfit >= 0 ? 'var(--primary)' : 'var(--red-600)' }}>
                KES {netProfit.toLocaleString()}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Latest Income</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--green-600)' }}>
                KES {currentMonthData.income.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Herd Summary & Alerts */}
      <div className="grid-2">
        {/* Donut Chart Card */}
        <div className="card">
          <div className="section-head">
            <div className="section-title">Herd Health Summary</div>
            <button className="btn btn-outline btn-sm" onClick={() => setPage('livestock')}>View All</button>
          </div>
          <DonutChart slices={[
            { label: 'Healthy', val: healthyCount > 0 ? healthyCount : 0, color: 'var(--green-400)' },
            { label: 'Treatment', val: stats.sickCows, color: 'var(--red-400)' },
            { label: 'In Checkup', val: stats.checkupCows || 0, color: 'var(--blue-400)' },
          ]} />
        </div>

        {/* LIVE Alerts List */}
        <div className="card">
          <div className="section-head">
            <div className="section-title">Alerts & Notifications</div>
            <Badge type={alerts.length > 0 ? "red" : "green"}>{alerts.length} action(s) required</Badge>
          </div>
          
          <div style={{ maxHeight: '250px', overflowY: 'auto', paddingRight: '4px' }}>
            {alerts.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No urgent alerts. Herd is healthy!</div>
            ) : (
              alerts.map(alert => (
                <div key={alert.id} className="alert-item">
                  <div className={`alert-icon ${alert.color}`}>{alert.icon}</div>
                  <div className="alert-body">
                    <div className="alert-title">{alert.title}</div>
                    <div className="alert-desc">{alert.desc}</div>
                  </div>
                  <Badge type={alert.color}>{alert.badge}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;