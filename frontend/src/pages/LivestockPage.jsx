import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge';
import AddCowModal from '../components/AddCowModal'; // IMPORT THE NEW MODAL

const LivestockPage = () => {
  const [cows, setCows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false); // MODAL STATE

  // Extracted fetch function so we can call it after adding a new cow
  const fetchCows = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/cows');
      setCows(response.data);
    } catch (error) {
      console.error("Error fetching cows:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCows();
  }, []);

  const filteredCows = cows.filter(c => {
    const matchSearch = c.id.toLowerCase().includes(search.toLowerCase()) || 
                        c.name.toLowerCase().includes(search.toLowerCase()) || 
                        (c.breed && c.breed.toLowerCase().includes(search.toLowerCase()));
    const matchFilter = filter === 'All' || c.status === filter;
    return matchSearch && matchFilter;
  });

  if (isLoading && cows.length === 0) return <div style={{ padding: '24px' }}>Loading livestock data...</div>;

  return (
    <div>
      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <span className="search-icon">🔍</span>
          <input placeholder="Search by ID, name, or breed..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['All', 'Healthy', 'In Treatment', 'In Checkup'].map(f => (
          <button key={f} className={`btn btn-${filter === f ? 'primary' : 'outline'} btn-sm`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
        {/* TIGGER THE MODAL HERE */}
        <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>+ Register Cow</button>
      </div>

      {/* Cow Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {['ID', 'Name', 'Breed', 'Age', 'Status', 'Health Score', 'Notes'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filteredCows.map(c => (
                <tr key={c.id}>
                  <td className="td-mono">{c.id}</td>
                  <td><strong>{c.name}</strong></td>
                  <td style={{ color: 'var(--text-muted)' }}>{c.breed}</td>
                  <td>{c.age} yrs</td>
                  <td>
                    <Badge type={c.status === 'Healthy' ? 'green' : c.status === 'In Treatment' ? 'red' : 'amber'}>
                      {c.status}
                    </Badge>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 60 }}>
                        <div 
                          className={`progress-fill ${c.health_score > 80 ? 'pf-green' : c.health_score > 60 ? 'pf-amber' : 'pf-red'}`} 
                          style={{ width: `${c.health_score}%` }}
                        ></div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{c.health_score}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* RENDER THE MODAL */}
      {showAddModal && (
        <AddCowModal 
          onClose={() => setShowAddModal(false)} 
          onSuccess={fetchCows} // Refreshes the table automatically!
        />
      )}
    </div>
  );
};

export default LivestockPage;