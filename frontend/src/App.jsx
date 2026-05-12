import React, { useState, useEffect } from 'react';
import ManagerDashboard from './pages/ManagerDashboard';
import LivestockPage from './pages/LivestockPage';
import WorkerInterface from './pages/WorkerInterface';
import VetPanel from './pages/VetPanel';
import AdminPanel from './pages/AdminPanel';
import LoginScreen from './pages/LoginScreen';
import ReportsPage from './pages/ReportsPage';
import TaskAllocationPage from './pages/TaskAllocationPage';
import './index.css';

const App = () => {
  // 1. INITIALIZE STATE FROM SESSION STORAGE
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = sessionStorage.getItem('maziwa_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [page, setPage] = useState(() => {
    return sessionStorage.getItem('maziwa_page') || '';
  }); 

  // --- NEW: DARK MODE STATE (Using sessionStorage) ---
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return sessionStorage.getItem('maziwa_theme') === 'true';
  });
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState(null);

  // --- NEW: APPLY DARK MODE THEME ---
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-dark', 'true');
      sessionStorage.setItem('maziwa_theme', 'true');
    } else {
      document.documentElement.removeAttribute('data-dark');
      sessionStorage.setItem('maziwa_theme', 'false');
    }
  }, [isDarkMode]);

  // 2. PERSIST PAGE STATE
  useEffect(() => {
    if (page) {
      sessionStorage.setItem('maziwa_page', page);
    }
  }, [page]);

  // 3. THE 30-MINUTE INACTIVITY TIMER
  useEffect(() => {
    if (!currentUser) return; 

    let timeoutId;

    const performAutoLogout = () => {
      alert("Your session has expired due to 30 minutes of inactivity. Please log in again.");
      handleLogout();
    };

    const resetTimer = () => {
      clearTimeout(timeoutId);
      // 1,800,000 milliseconds = 30 minutes
      timeoutId = setTimeout(performAutoLogout, 1800000); 
    };

    const activeEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    activeEvents.forEach(event => document.addEventListener(event, resetTimer));
    resetTimer();

    return () => {
      activeEvents.forEach(event => document.removeEventListener(event, resetTimer));
      clearTimeout(timeoutId);
    };
  }, [currentUser]);

  // Handle successful login
  const handleLoginSuccess = (user) => {
    sessionStorage.setItem('maziwa_user', JSON.stringify(user));
    setCurrentUser(user);
    
    if (user.role === 'Farm Manager') setPage('dashboard');
    else if (user.role === 'Farm Worker') setPage('worker');
    else if (user.role === 'Veterinarian') setPage('vet');
    else if (user.role === 'Admin') setPage('admin');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('maziwa_token');
    sessionStorage.removeItem('maziwa_user');
    sessionStorage.removeItem('maziwa_page');
    // Note: We deliberately keep 'maziwa_theme' so their preference survives logging out!
    
    setCurrentUser(null);
    setPage('');
  };

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  const renderPageContent = () => {
    if (page === 'dashboard') return <ManagerDashboard setPage={setPage} setModal={setModal} />;
    if (page === 'livestock') return <LivestockPage setModal={setModal} />;
    if (page === 'tasks') return <TaskAllocationPage />;
    if (page === 'worker') return <WorkerInterface currentUser={currentUser} />;
    if (page === 'vet') return <VetPanel currentUser={currentUser} />;
    if (page === 'admin') return <AdminPanel currentUser={currentUser} setModal={setModal} />;
    if (page === 'reports') return <ReportsPage />;
    return <div className="page">Page not found or unauthorized...</div>;
  };

  const renderSidebarNav = () => {
    if (currentUser.role === 'Farm Manager') {
      return (
        <>
          <div className="nav-section-label">Overview</div>
          <div className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => { setPage('dashboard'); setSidebarOpen(false); }}>
            <span className="nav-icon">⊞</span> Dashboard
          </div>
          <div className={`nav-item ${page === 'livestock' ? 'active' : ''}`} onClick={() => { setPage('livestock'); setSidebarOpen(false); }}>
            <span className="nav-icon">🐄</span> Livestock Registry
          </div>
          <div className={`nav-item ${page === 'tasks' ? 'active' : ''}`} onClick={() => { setPage('tasks'); setSidebarOpen(false); }}>
            <span className="nav-icon">📋</span> Task Allocation
          </div>
          <div className={`nav-item ${page === 'reports' ? 'active' : ''}`} onClick={() => { setPage('reports'); setSidebarOpen(false); }}>
            <span className="nav-icon">📊</span> Reports & Analytics
          </div>
        </>
      );
    }
    if (currentUser.role === 'Farm Worker') {
      return (
        <>
          <div className="nav-section-label">My Shift</div>
          <div className={`nav-item ${page === 'worker' ? 'active' : ''}`} onClick={() => { setPage('worker'); setSidebarOpen(false); }}>
            <span className="nav-icon">✓</span> Tasks & Milk Log
          </div>
        </>
      );
    }
    if (currentUser.role === 'Veterinarian') {
      return (
        <>
          <div className="nav-section-label">Clinical</div>
          <div className={`nav-item ${page === 'vet' ? 'active' : ''}`} onClick={() => { setPage('vet'); setSidebarOpen(false); }}>
            <span className="nav-icon">🩺</span> Vet Panel
          </div>
        </>
      );
    }
    if (currentUser.role === 'Admin') {
      return (
        <>
          <div className="nav-section-label">System</div>
          <div className={`nav-item ${page === 'admin' ? 'active' : ''}`} onClick={() => { setPage('admin'); setSidebarOpen(false); }}>
            <span className="nav-icon">🔐</span> Admin Console
          </div>
        </>
      );
    }
  };

  return (
    <div className="app-layout">
      <div className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)}></div>
      
      <aside className={`sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">🐄</div>
          <div>
            <div className="logo-text">MaziwaFarm</div>
            <div className="logo-sub">Farm Management</div>
          </div>
        </div>
        
        <div className="sidebar-role">
          <div className="role-badge">{currentUser.role}</div>
          <div className="role-name">{currentUser.name}</div>
          <div className="role-email">{currentUser.email}</div>
        </div>

        <nav className="sidebar-nav" style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Dynamic Navigation Injection */}
          <div style={{ flex: 1 }}>
            {renderSidebarNav()}
          </div>
          
          {/* Bottom Account Section */}
          <div className="sidebar-footer" style={{ borderTop: 'none', padding: '0' }}>
            <div className="nav-section-label">Account</div>
            
            {/* --- NEW THEME TOGGLE (Uses CSS classes you provided) --- */}
            <button className="dark-toggle" onClick={() => setIsDarkMode(!isDarkMode)}>
              <span className="nav-icon">{isDarkMode ? '🌙' : '☀️'}</span>
              <span style={{ flex: 1, textAlign: 'left' }}>Dark Mode</span>
              <div className="toggle-track">
                <div className="toggle-thumb"></div>
              </div>
            </button>

            <div className="nav-item" onClick={handleLogout} style={{ marginTop: 4, color: 'var(--red-600)' }}>
              <span className="nav-icon">→</span> Sign Out
            </div>
          </div>
        </nav>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <button className="menu-btn icon-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
          <span className="topbar-title">MaziwaFarm Portal</span>
        </div>
        <div className="page">
          {renderPageContent()}
        </div>
      </main>
    </div>
  );
};

export default App;