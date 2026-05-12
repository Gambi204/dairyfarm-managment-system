import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge';

const VetPanel = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState('health');
  const [search, setSearch] = useState('');
  
  // Live State
  const [cows, setCows] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State Control (Manages which form is open)
  const [modal, setModal] = useState({ isOpen: false, type: '', data: null });
  const closeModal = () => setModal({ isOpen: false, type: '', data: null });

  // Fetch all vet data on load
  const fetchVetData = async () => {
    try {
      const [cowsRes, treatmentsRes, vaccinesRes] = await Promise.all([
        api.get('/cows'),
        api.get('/health/treatments'),
        api.get('/health/vaccinations')
      ]);
      setCows(cowsRes.data);
      setTreatments(treatmentsRes.data);
      setVaccinations(vaccinesRes.data);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching vet data:", error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVetData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toISOString().split('T')[0];
  };

  // --- API HANDLERS ---

  // 1. Save Health & Notes
  const handleSaveHealth = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updates = {
      health_score: parseInt(formData.get('health_score')),
      status: formData.get('status'),
      notes: formData.get('notes')
    };

    try {
      await api.put(`/cows/${modal.data.id}/health`, updates);
      setCows(cows.map(c => c.id === modal.data.id ? { ...c, ...updates } : c));
      closeModal();
    } catch (err) {
      alert("Failed to update health record.");
    }
  };

  // 2. Save Treatment (Add or Edit)
  const handleSaveTreatment = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData.entries());

    try {
      if (modal.type === 'addTreatment') {
        // Automatically assign the logged-in Vet
        payload.vet_id = currentUser.id; 
        payload.treatment_date = new Date().toISOString().split('T')[0];
        
        const res = await api.post('/health/treatments', payload);
        // Optimistic UI update including the current user's name
        setTreatments([{ ...res.data, vet_name: currentUser.name }, ...treatments]);
      } else if (modal.type === 'editTreatment') {
        const res = await api.put(`/health/treatments/${modal.data.id}`, payload);
        setTreatments(treatments.map(t => t.id === modal.data.id ? { ...t, ...payload } : t));
      }
      closeModal();
    } catch (err) {
      alert("Failed to save treatment.");
    }
  };

  // 3. Save Vaccination (Add)
  const handleSaveVaccine = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      cow_id: formData.get('cow_id'),
      vaccine: formData.get('vaccine'),
      due_date: formData.get('due_date'),
      status: formData.get('status'),
      vet_id: currentUser.id // Auto-assign Vet
    };

    try {
      const res = await api.post('/health/vaccinations', payload);
      setVaccinations([...vaccinations, { ...res.data, vet_name: currentUser.name }]);
      closeModal();
    } catch (err) {
      alert("Failed to add vaccination.");
    }
  };

  // 4. Mark Vaccine as Done
  const handleMarkVaccineDone = async (id) => {
    try {
      await api.put(`/health/vaccinations/${id}/complete`);
      setVaccinations(vaccinations.map(v => v.id === id ? { ...v, status: 'Completed' } : v));
    } catch (err) {
      alert("Failed to mark as complete.");
    }
  };


  if (isLoading) return <div style={{ padding: '24px' }}>Loading clinical records...</div>;

  const filteredCows = cows.filter(c => c.id.toLowerCase().includes(search.toLowerCase()) || c.name.toLowerCase().includes(search.toLowerCase()));
  const overdueVaccines = vaccinations.filter(v => v.status === 'Overdue');
  const dueSoonVaccines = vaccinations.filter(v => v.status === 'Due Soon');

  return (
    <div>
      {/* Quick Stats & Tabs remain unchanged */}
      <div className="quick-stats" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Herd', val: cows.length },
          { label: 'Healthy', val: cows.filter(c => c.status === 'Healthy').length, col: 'var(--green-600)' },
          { label: 'In Treatment', val: cows.filter(c => c.status === 'In Treatment').length, col: 'var(--red-400)' },
          { label: 'In Checkup', val: cows.filter(c => c.status === 'In Checkup').length, col: 'var(--blue-400)' },
          { label: 'Vaccinations Due', val: overdueVaccines.length + dueSoonVaccines.length, col: 'var(--amber-600)' }
        ].map((s, i) => (
          <div key={i} className="qs-item">
            <div className="qs-val" style={{ color: s.col || 'var(--text)' }}>{s.val}</div>
            <div className="qs-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 2, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {[
          { key: 'health', label: 'Animal Records' },
          { key: 'treatments', label: 'Treatments' },
          { key: 'vaccines', label: 'Vaccinations' }
        ].map(t => (
          <button 
            key={t.key} onClick={() => setActiveTab(t.key)}
            style={{ 
              padding: '8px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', 
              fontSize: 13, fontWeight: activeTab === t.key ? 600 : 400,
              color: activeTab === t.key ? 'var(--primary)' : 'var(--text-muted)', 
              borderBottom: activeTab === t.key ? '2px solid var(--primary)' : '2px solid transparent', marginBottom: -1 
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: ANIMAL RECORDS */}
      {activeTab === 'health' && (
        <div className="card">
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div className="search-bar" style={{ flex: 1 }}>
              <span className="search-icon">🔍</span>
              <input placeholder="Search cow by ID or name..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setModal({ isOpen: true, type: 'addTreatment', data: null })}>+ New Treatment</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>{['ID', 'Name', 'Breed', 'Status', 'Health Score', 'Notes', 'Action'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filteredCows.map(c => (
                  <tr key={c.id}>
                    <td className="td-mono">{c.id}</td>
                    <td className="td-bold">{c.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.breed}</td>
                    <td><Badge type={c.status === 'Healthy' ? 'green' : c.status === 'In Treatment' ? 'red' : 'amber'}>{c.status}</Badge></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className={`progress-fill ${c.health_score > 80 ? 'pf-green' : c.health_score > 60 ? 'pf-amber' : 'pf-red'}`} style={{ width: `${c.health_score}%` }}></div>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{c.health_score}%</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.notes || '—'}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setModal({ isOpen: true, type: 'updateHealth', data: c })}>Update Health</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: TREATMENTS */}
      {activeTab === 'treatments' && (
        <div className="card">
          <div className="section-head" style={{ marginBottom: 16 }}>
            <div className="section-title">Treatment History</div>
            <button className="btn btn-primary btn-sm" onClick={() => setModal({ isOpen: true, type: 'addTreatment', data: null })}>+ New Treatment</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>{['Tx ID', 'Cow', 'Condition', 'Diagnosis', 'Medication', 'Date', 'Vet', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {treatments.map(t => (
                  <tr key={t.id}>
                    <td className="td-mono">{t.id}</td>
                    <td className="td-bold">{t.cow_id}</td>
                    <td>{t.condition}</td>
                    <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, color: 'var(--text-muted)' }}>{t.diagnosis}</td>
                    <td style={{ fontSize: 12 }}>{t.medication}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(t.treatment_date)}</td>
                    <td style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>{t.vet_name || '—'}</td>
                    <td><Badge type={t.status === 'Ongoing' ? 'amber' : 'green'}>{t.status}</Badge></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal({ isOpen: true, type: 'editTreatment', data: t })}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: VACCINATIONS */}
      {activeTab === 'vaccines' && (
        <div>
          {(overdueVaccines.length > 0 || dueSoonVaccines.length > 0) && (
            <div style={{ marginBottom: 16, padding: 14, background: 'var(--amber-50)', border: '1px solid var(--amber-400)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 20 }}>⚠</span>
              <div>
                {overdueVaccines.length > 0 && <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--red-600)' }}>{overdueVaccines.length} vaccinations are overdue</div>}
                {dueSoonVaccines.length > 0 && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{dueSoonVaccines.length} are due within the next 7 days</div>}
              </div>
            </div>
          )}

          <div className="card">
            <div className="section-head" style={{ marginBottom: 16 }}>
              <div className="section-title">Vaccination Schedule</div>
              <button className="btn btn-primary btn-sm" onClick={() => setModal({ isOpen: true, type: 'addVaccine', data: null })}>+ Schedule Vaccine</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>{['Cow ID', 'Vaccine', 'Due Date', 'Status', 'Assigned Vet', 'Action'].map(h => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {vaccinations.map(v => (
                    <tr key={v.id}>
                      <td className="td-mono">{v.cow_id}</td>
                      <td className="td-bold">{v.vaccine}</td>
                      <td style={{ fontSize: 12 }}>{formatDate(v.due_date)}</td>
                      <td>
                        {/* Status dynamically updates to green 'Completed' when marked done */}
                        <Badge type={v.status === 'Completed' ? 'green' : v.status === 'Overdue' ? 'red' : v.status === 'Due Soon' ? 'amber' : 'blue'}>
                          {v.status}
                        </Badge>
                      </td>
                      <td style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>{v.vet_name || 'Unassigned'}</td>
                      <td>
                        <button 
                          className={`btn ${v.status === 'Completed' ? 'btn-ghost' : 'btn-primary'} btn-sm`} 
                          onClick={() => handleMarkVaccineDone(v.id)}
                          disabled={v.status === 'Completed'}
                        >
                          {v.status === 'Completed' ? '✓ Done' : 'Mark Done'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- ALL MODALS --- */}
      {modal.isOpen && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') closeModal(); }}>
          <div className="modal">
            
            {/* 1. UPDATE HEALTH MODAL */}
            {modal.type === 'updateHealth' && (
              <form onSubmit={handleSaveHealth}>
                <div className="modal-head">
                  <div className="modal-title">Update Health: {modal.data.name} ({modal.data.id})</div>
                  <button className="modal-close" onClick={closeModal} type="button">✕</button>
                </div>
                <div className="modal-body">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Health Score (0-100)</label>
                      <input type="number" name="health_score" className="form-input" defaultValue={modal.data.health_score} min="0" max="100" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select name="status" className="form-input" defaultValue={modal.data.status}>
                        <option value="Healthy">Healthy</option>
                        <option value="In Checkup">In Checkup</option>
                        <option value="In Treatment">In Treatment</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Clinical Notes</label>
                    <textarea name="notes" className="form-input" rows="3" defaultValue={modal.data.notes} placeholder="Add observation notes..."></textarea>
                  </div>
                </div>
                <div className="modal-foot">
                  <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Health Record</button>
                </div>
              </form>
            )}

            {/* 2. ADD/EDIT TREATMENT MODAL */}
            {(modal.type === 'addTreatment' || modal.type === 'editTreatment') && (
              <form onSubmit={handleSaveTreatment}>
                <div className="modal-head">
                  <div className="modal-title">{modal.type === 'addTreatment' ? 'Add New Treatment' : `Edit Treatment ${modal.data.id}`}</div>
                  <button className="modal-close" onClick={closeModal} type="button">✕</button>
                </div>
                <div className="modal-body">
                  {modal.type === 'addTreatment' && (
                    <div className="form-group">
                      <label className="form-label">Cow ID</label>
                      <input type="text" name="cow_id" className="form-input" placeholder="e.g. MW-001" required />
                    </div>
                  )}
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Condition</label>
                      <input type="text" name="condition" className="form-input" defaultValue={modal.data?.condition} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select name="status" className="form-input" defaultValue={modal.data?.status || 'Ongoing'}>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Diagnosis</label>
                    <input type="text" name="diagnosis" className="form-input" defaultValue={modal.data?.diagnosis} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Medication Provided</label>
                    <input type="text" name="medication" className="form-input" defaultValue={modal.data?.medication} required />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Vet Notes</label>
                    <textarea name="notes" className="form-input" rows="2" defaultValue={modal.data?.notes}></textarea>
                  </div>
                </div>
                <div className="modal-foot">
                  <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{modal.type === 'addTreatment' ? 'Create Treatment' : 'Save Changes'}</button>
                </div>
              </form>
            )}

            {/* 3. ADD VACCINATION MODAL */}
            {modal.type === 'addVaccine' && (
              <form onSubmit={handleSaveVaccine}>
                <div className="modal-head">
                  <div className="modal-title">Schedule Vaccination</div>
                  <button className="modal-close" onClick={closeModal} type="button">✕</button>
                </div>
                <div className="modal-body">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Cow ID</label>
                      <input type="text" name="cow_id" className="form-input" placeholder="e.g. MW-002" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Vaccine Name</label>
                      <input type="text" name="vaccine" className="form-input" placeholder="e.g. FMD Vaccine" required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Due Date</label>
                      <input type="date" name="due_date" className="form-input" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select name="status" className="form-input" defaultValue="Upcoming">
                        <option value="Upcoming">Upcoming</option>
                        <option value="Due Soon">Due Soon</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-foot">
                  <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Schedule Vaccine</button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </div>
  );
};

export default VetPanel;