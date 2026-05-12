import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge';

const AdminPanel = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState('users');
  
  // --- USERS STATE ---
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'Farm Worker', // Correct default role
    password: ''
  });

  // --- LOGS STATE ---
  const [logs, setLogs] = useState([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  // --- SYSTEM STATS STATE (Real-time tracking) ---
  const [systemStats, setSystemStats] = useState({
    health: 'Calculating...',
    dbSize: 'Calculating...'
  });

  // Fetch all users on load
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/users');
        setUsers(response.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching users:", error);
        setIsLoading(false);
      }
    };
    
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  // Fetch system logs when Logs tab is clicked
  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoadingLogs(true);
      try {
        const response = await api.get('/logs');
        setLogs(response.data);
      } catch (error) {
        console.error("Error fetching logs:", error);
      } finally {
        setIsLoadingLogs(false);
      }
    };
    
    if (activeTab === 'logs') {
      fetchLogs();
    }
  }, [activeTab]);

  // --- NEW: REAL-TIME SYSTEM STATS ---
  useEffect(() => {
    const fetchSystemStats = async () => {
      try {
        const response = await api.get('/system/stats');
        setSystemStats({
          health: response.data.systemHealth,
          dbSize: response.data.dbSize
        });
      } catch (error) {
        console.error("Error fetching system stats:", error);
        setSystemStats({ health: 'Error', dbSize: 'Error' });
      }
    };

    // Fetch immediately on mount
    fetchSystemStats();

    // Poll server every 5 seconds
    const intervalId = setInterval(fetchSystemStats, 5000);
    
    // Cleanup interval when component unmounts
    return () => clearInterval(intervalId);
  }, []);

  // Helper to format timestamps gracefully
  const formatDateTime = (dateString) => {
    if (!dateString) return 'Never logged in';
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', { 
      day: '2-digit', month: 'short', year: 'numeric', 
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  };

  // --- CSV EXPORT LOGIC ---
  const handleExportCSV = () => {
    if (logs.length === 0) {
      alert("No logs available to export.");
      return;
    }

    const headers = ["Timestamp", "User", "Action", "Details"];
    
    const rows = logs.map(log => {
      const time = formatDateTime(log.created_at);
      const user = log.user_name || 'System Auto';
      const action = log.action;
      const details = `"${(log.details || '').replace(/"/g, '""')}"`; // Escape quotes to prevent CSV breaking
      return `${time},${user},${action},${details}`;
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `MaziwaFarm_System_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- USER MANAGEMENT HANDLERS ---

  const handleToggleStatus = async (user) => {
    if (user.id === currentUser?.id) {
      alert("Action denied: You cannot change your own admin status.");
      return;
    }

    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    
    setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));

    try {
      await api.patch(`/users/${user.id}/status`, { status: newStatus });
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update user status on the server.");
      setUsers(users.map(u => u.id === user.id ? { ...u, status: user.status } : u));
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser?.id) {
      alert("Action denied: You cannot delete your own admin account.");
      return;
    }

    const confirmDelete = window.confirm("Are you sure you want to delete this user? This action cannot be undone.");
    
    if (confirmDelete) {
      try {
        await api.delete(`/users/${userId}`);
        setUsers(users.filter(u => u.id !== userId));
      } catch (error) {
        console.error("Error deleting user:", error);
        alert("Failed to delete user.");
      }
    }
  };

  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: newUser.name,
        role: newUser.role,
        email: newUser.email,
        password: newUser.password
      };

      const response = await api.post('/auth/register', payload);
      
      if (response.data && response.data.user) {
         setUsers([...users, { ...response.data.user, status: 'Active' }]);
      }
      
      setNewUser({ name: '', email: '', role: 'Farm Worker', password: '' });
      setShowAddUserModal(false);
      alert("User registered successfully!");
      
    } catch (error) {
      console.error("Error creating user:", error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Failed to register new user.";
      alert(errorMsg);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser({ ...newUser, [name]: value });
  };

  if (isLoading && activeTab === 'users') {
    return <div style={{ padding: '24px' }}>Loading system users...</div>;
  }

  // --- DYNAMIC HEALTH COLOR LOGIC ---
  const healthValue = parseFloat(systemStats.health);
  const healthColor = isNaN(healthValue) ? 'var(--text)' : (healthValue > 50 ? 'var(--green-600)' : 'var(--red-600)');

  return (
    <div style={{ position: 'relative' }}>
      {/* Admin Quick Stats - NOW LIVE */}
      <div className="quick-stats" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Users', val: users.length },
          { label: 'Active', val: users.filter(u => u.status === 'Active' || !u.status).length },
          { label: 'System Health', val: systemStats.health, col: healthColor },
          { label: 'DB Size', val: systemStats.dbSize }
        ].map((s, i) => (
          <div key={i} className="qs-item">
            <div className="qs-val" style={{ color: s.col || 'var(--text)' }}>{s.val}</div>
            <div className="qs-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {[
          { key: 'users', label: 'Users' },
          { key: 'logs', label: 'System Logs' },
          { key: 'settings', label: 'Settings' }
        ].map(t => (
          <button 
            key={t.key} 
            onClick={() => setActiveTab(t.key)}
            style={{ 
              padding: '8px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', 
              fontSize: 13, fontWeight: activeTab === t.key ? 600 : 400,
              color: activeTab === t.key ? 'var(--primary)' : 'var(--text-muted)', 
              borderBottom: activeTab === t.key ? '2px solid var(--primary)' : '2px solid transparent', 
              marginBottom: -1 
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: USERS */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="section-head" style={{ marginBottom: 16 }}>
            <div className="section-title">User Management</div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddUserModal(true)}>+ Add User</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Name', 'Role', 'Email', 'Status', 'Last Login', 'Actions'].map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ 
                          width: 30, height: 30, borderRadius: '50%', background: 'var(--primary-bg)', 
                          display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          fontSize: 12, fontWeight: 700, color: 'var(--primary)', flexShrink: 0 
                        }}>
                          {u.name ? u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge type={
                        u.role === 'Admin' ? 'blue' : 
                        u.role === 'Veterinarian' ? 'teal' : 
                        u.role === 'Farm Manager' ? 'green' : 'gray'
                      }>
                        {u.role}
                      </Badge>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</td>
                    <td><Badge type={u.status === 'Inactive' ? 'gray' : 'green'}>{u.status || 'Active'}</Badge></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDateTime(u.last_login)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button 
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleStatus(u)}
                          disabled={currentUser?.id === u.id}
                        >
                          {u.status === 'Active' || !u.status ? 'Deactivate' : 'Activate'}
                        </button>
                        <button 
                          className="btn btn-danger btn-sm" 
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={currentUser?.id === u.id}
                        >
                          Del
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB: LOGS --- */}
      {activeTab === 'logs' && (
        <div className="card">
          <div className="section-head" style={{ marginBottom: 16 }}>
            <div className="section-title">System Activity Logs</div>
            <button className="btn btn-outline btn-sm" onClick={handleExportCSV}>
              ↓ Export CSV
            </button>
          </div>
          
          {isLoadingLogs ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading logs...
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length > 0 ? (
                    logs.map(log => (
                      <tr key={log.id}>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDateTime(log.created_at)}</td>
                        <td style={{ fontWeight: 600, fontSize: 13 }}>{log.user_name || 'System Auto'}</td>
                        <td>
                          <Badge type="gray">{log.action}</Badge>
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{log.details}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                        No system logs recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="grid-2">
          <div className="card">
            <div className="section-title" style={{ marginBottom: 16 }}>Farm Settings</div>
            {['Farm Name', 'Location', 'License No.', 'Contact Email', 'Phone'].map((label, i) => (
              <div key={i} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" defaultValue={['Maziwa Farm Ltd', 'Kiambu County, Kenya', 'KE-LIC-2024-0042', 'admin@maziwafarm.co.ke', '+254 712 345 678'][i]} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-primary">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* --- INLINE ADD USER MODAL --- */}
      {showAddUserModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', zIndex: 1000 
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', backgroundColor: '#fff', padding: '24px' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Register New User</h3>
            
            <form onSubmit={handleAddUserSubmit}>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label className="form-label">Full Name</label>
                <input 
                  className="form-input" required
                  type="text" name="name" 
                  value={newUser.name} onChange={handleInputChange} 
                />
              </div>

              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label className="form-label">Email Address</label>
                <input 
                  className="form-input" required
                  type="email" name="email" 
                  value={newUser.email} onChange={handleInputChange} 
                />
              </div>

              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label className="form-label">Role</label>
                <select 
                  className="form-input" 
                  name="role" 
                  value={newUser.role} onChange={handleInputChange}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border)' }}
                >
                  <option value="Farm Worker">Farm Worker</option>
                  <option value="Farm Manager">Farm Manager</option>
                  <option value="Veterinarian">Veterinarian</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label">Temporary Password</label>
                <input 
                  className="form-input" required
                  type="password" name="password" 
                  value={newUser.password} onChange={handleInputChange} 
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setShowAddUserModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;