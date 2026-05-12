import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge';

const WorkerInterface = ({ currentUser }) => {
  const [tasks, setTasks] = useState([]);
  const [cows, setCows] = useState([]);
  const [milkInputs, setMilkInputs] = useState({}); // Stores inputs like: { 'MW-001': { am: '12', pm: '10' } }
  const [isLoading, setIsLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState('');

  // 1. Fetch data on load
  useEffect(() => {
    const fetchWorkerData = async () => {
      try {
        // Fetch tasks (filtered by worker), cows, and today's existing milk records simultaneously
        const [tasksRes, cowsRes, milkRes] = await Promise.all([
          api.get(`/tasks?worker_id=${currentUser.id}`),
          api.get('/cows'),
          api.get('/milk/today') // The new endpoint we created!
        ]);
        
        setTasks(tasksRes.data);
        setCows(cowsRes.data);

        // Pre-fill the milkInputs state with any data already saved today (e.g., AM session)
        const loadedInputs = {};
        milkRes.data.forEach(record => {
          if (!loadedInputs[record.cow_id]) {
            loadedInputs[record.cow_id] = { am: '', pm: '' };
          }
          // Dynamically map 'AM'/'PM' to 'am'/'pm' in our state
          loadedInputs[record.cow_id][record.session.toLowerCase()] = record.yield_liters;
        });
        setMilkInputs(loadedInputs);
        
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching worker data:", error);
        setIsLoading(false);
      }
    };
    
    if (currentUser?.id) {
      fetchWorkerData();
    }
  }, [currentUser]);

  // 2. Handle Task Toggling
  const toggleTask = async (id, currentStatus) => {
    // Optimistic Update: Change the UI instantly
    setTasks(tasks.map(t => t.id === id ? { ...t, is_done: !currentStatus } : t));
    
    try {
      // Send the update to the backend
      await api.put(`/tasks/${id}/toggle`, { is_done: !currentStatus });
    } catch (error) {
      console.error("Failed to toggle task:", error);
      // Revert the UI if the database update fails
      setTasks(tasks.map(t => t.id === id ? { ...t, is_done: currentStatus } : t));
    }
  };

  // 3. Handle Milk Input Changes
  const handleMilkChange = (cowId, session, value) => {
    setMilkInputs(prev => ({
      ...prev,
      [cowId]: {
        ...prev[cowId],
        [session]: value
      }
    }));
  };

  // 4. Bulk Save Milk Records to Database
  const saveMilkRecords = async () => {
    setSaveMessage('Saving records...');
    
    // Transform our state object into the array format the backend expects
    const recordsToSave = [];
    
    Object.keys(milkInputs).forEach(cowId => {
      const data = milkInputs[cowId];
      if (data.am && data.am !== '') {
        recordsToSave.push({ cow_id: cowId, session: 'AM', yield: parseFloat(data.am) });
      }
      if (data.pm && data.pm !== '') {
        recordsToSave.push({ cow_id: cowId, session: 'PM', yield: parseFloat(data.pm) });
      }
    });

    if (recordsToSave.length === 0) {
      setSaveMessage('No data to save.');
      setTimeout(() => setSaveMessage(''), 3000);
      return;
    }

    try {
      // Send bulk data to the new save endpoint
      await api.post('/milk/today', { 
        records: recordsToSave, 
        user_id: currentUser.id 
      });
      setSaveMessage('Records saved successfully! 💾');
    } catch (error) {
      console.error("Error saving milk records:", error);
      setSaveMessage('❌ Failed to save records.');
    }
    
    // Clear the success message after 3 seconds (but leave the inputs visible!)
    setTimeout(() => setSaveMessage(''), 3000);
  };

  if (isLoading) return <div style={{ padding: '24px' }}>Loading your shift data...</div>;

  const doneCount = tasks.filter(t => t.is_done).length;

  return (
    <div>
      {/* Quick Stats */}
      <div className="quick-stats" style={{ marginBottom: 20 }}>
        {[
          { label: 'Tasks Today', val: tasks.length },
          { label: 'Completed', val: doneCount },
          { label: 'Pending', val: tasks.length - doneCount },
          { label: 'Shift', val: 'Morning' }
        ].map((s, i) => (
          <div key={i} className="qs-item">
            <div className="qs-val">{s.val}</div>
            <div className="qs-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Tasks Card */}
        <div className="card">
          <div className="section-head">
            <div className="section-title">Today's Tasks</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{doneCount}/{tasks.length} done</div>
          </div>
          
          <div style={{ marginBottom: 12 }}>
            <div className="progress-bar">
              <div 
                className="progress-fill pf-green" 
                style={{ width: `${tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          
          {tasks.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No tasks assigned for you today.
            </div>
          ) : (
            tasks.map(t => (
              <div key={t.id} className="task-item">
                <div 
                  className={`task-check ${t.is_done ? 'done' : ''}`} 
                  onClick={() => toggleTask(t.id, t.is_done)}
                  style={{ cursor: 'pointer' }}
                >
                  {t.is_done && <span style={{ color: '#fff', fontSize: 11 }}>✓</span>}
                </div>
                <div className="task-body">
                  <div className={`task-title ${t.is_done ? 'done' : ''}`}>{t.title}</div>
                  <div className="task-meta">{t.scheduled_time} · {t.category || 'General Task'}</div>
                </div>
                <span className={`task-priority priority-${t.priority}`}>{t.priority.toUpperCase()}</span>
              </div>
            ))
          )}
        </div>

        {/* Milk Collection Card */}
        <div className="card">
          <div className="section-head">
            <div className="section-title">Record Milk Collection</div>
            <Badge type="blue">Daily Log</Badge>
          </div>
          
          <div className="table-wrap" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Cow ID</th>
                  <th>Name</th>
                  <th>AM (L)</th>
                  <th>PM (L)</th>
                  <th>Total (L)</th> {/* New Column */}
                </tr>
              </thead>
              <tbody>
                {cows.map(c => {
                  // Calculate the live total for this row
                  const amValue = parseFloat(milkInputs[c.id]?.am) || 0;
                  const pmValue = parseFloat(milkInputs[c.id]?.pm) || 0;
                  const dailyTotal = (amValue + pmValue).toFixed(1);

                  return (
                    <tr key={c.id}>
                      <td className="td-mono">{c.id}</td>
                      <td style={{ fontWeight: 500 }}>{c.name}</td>
                      <td>
                        <input 
                          type="number" 
                          className="form-input" 
                          style={{ width: 70, padding: '4px 8px', fontSize: 13 }} 
                          value={milkInputs[c.id]?.am || ''}
                          onChange={(e) => handleMilkChange(c.id, 'am', e.target.value)}
                          min={0} max={50} step={0.1} 
                          placeholder="0.0"
                        />
                      </td>
                      <td>
                        <input 
                          type="number" 
                          className="form-input" 
                          style={{ width: 70, padding: '4px 8px', fontSize: 13 }} 
                          value={milkInputs[c.id]?.pm || ''}
                          onChange={(e) => handleMilkChange(c.id, 'pm', e.target.value)}
                          min={0} max={50} step={0.1} 
                          placeholder="0.0"
                        />
                      </td>
                      <td style={{ fontWeight: 600, color: dailyTotal > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                        {dailyTotal > 0 ? dailyTotal : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: 'var(--green-600)', fontWeight: 600 }}>
              {saveMessage}
            </span>
            <button className="btn btn-primary btn-sm" onClick={saveMilkRecords}>
              💾 Save Records
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerInterface;