import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/Badge'; // Assuming you have this component

const TaskAllocationPage = () => {
  const [workers, setWorkers] = useState([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    title: '',
    scheduled_time: '',
    scheduled_date: new Date().toISOString().split('T')[0], // Defaults to today
    priority: 'med',
    category: 'General'
  });

  // 1. Fetch Farm Workers on Component Mount
  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const response = await api.get('/users');
        // Filter out only Farm Workers
        const farmWorkers = response.data.filter(u => u.role === 'Farm Worker');
        setWorkers(farmWorkers);
      } catch (error) {
        console.error("Error fetching workers:", error);
      }
    };
    fetchWorkers();
  }, []);

  // 2. Fetch Tasks when a worker is selected
  useEffect(() => {
    if (!selectedWorkerId) {
      setTasks([]);
      return;
    }

    const fetchTasks = async () => {
      setIsLoading(true);
      try {
        const response = await api.get(`/tasks/worker/${selectedWorkerId}`);
        setTasks(response.data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, [selectedWorkerId]);

  // --- HANDLERS ---
  const handleOpenAddModal = () => {
    if (!selectedWorkerId) {
      alert("Please select a Farm Worker first to assign a task.");
      return;
    }
    setFormData({
      id: null, title: '', scheduled_time: '', 
      scheduled_date: new Date().toISOString().split('T')[0], 
      priority: 'med', category: 'General'
    });
    setIsEditing(false);
    setShowModal(true);
  };

  const handleOpenEditModal = (task) => {
    // Format date properly for the input field
    const formattedDate = task.scheduled_date ? new Date(task.scheduled_date).toISOString().split('T')[0] : '';
    setFormData({
      id: task.id, title: task.title, scheduled_time: task.scheduled_time || '',
      scheduled_date: formattedDate, priority: task.priority, category: task.category
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await api.delete(`/tasks/${taskId}`);
        setTasks(tasks.filter(t => t.id !== taskId));
      } catch (error) {
        console.error("Error deleting task:", error);
        alert("Failed to delete task.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        // UPDATE TASK
        const response = await api.put(`/tasks/${formData.id}`, formData);
        setTasks(tasks.map(t => t.id === formData.id ? response.data : t));
      } else {
        // CREATE NEW TASK
        // Automatically attach the currently selected worker's ID
        const payload = { ...formData, assignee_id: selectedWorkerId };
        const response = await api.post('/tasks', payload);
        setTasks([response.data, ...tasks]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Error saving task:", error);
      alert("Failed to save task.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Helper for 12-hour time formatting
  const formatTime = (timeString) => {
    if (!timeString) return 'Anytime';
    const [hourString, minute] = timeString.split(':');
    const hour = parseInt(hourString, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minute} ${ampm}`;
  };

  return (
    <div style={{ position: 'relative' }}>
      <div className="section-head" style={{ marginBottom: 20 }}>
        <h2 className="section-title">Task Allocation</h2>
      </div>

      {/* TOP CONTROLS: Select Worker & Add Task Button */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', gap: '16px', alignItems: 'flex-end' }}>
        <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
          <label className="form-label">Select Farm Worker to View/Assign Tasks</label>
          <select 
            className="form-input" 
            value={selectedWorkerId} 
            onChange={(e) => setSelectedWorkerId(e.target.value)}
          >
            <option value="">-- Choose a Worker --</option>
            {workers.map(worker => (
              <option key={worker.id} value={worker.id}>{worker.name} ({worker.email})</option>
            ))}
          </select>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleOpenAddModal}
          disabled={!selectedWorkerId}
        >
          + Assign New Task
        </button>
      </div>

      {/* TASKS DISPLAY SECTION */}
      {selectedWorkerId && (
        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>Assigned Workload</div>
          
          {isLoading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div style={{ padding: '30px', textAlign: 'center', background: 'var(--bg)', borderRadius: 8, color: 'var(--text-muted)' }}>
              No tasks currently assigned to this worker.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Task Description</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Date & Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(task => (
                    <tr key={task.id}>
                      {/* Note: The manager sees the status, but the worker edits it! */}
                      <td>
                        <Badge type={task.is_done ? 'green' : 'gray'}>
                          {task.is_done ? 'Completed' : 'Pending'}
                        </Badge>
                      </td>
                      <td style={{ fontWeight: 500 }}>{task.title}</td>
                      <td>{task.category}</td>
                      <td>
                        <Badge type={task.priority === 'high' ? 'red' : task.priority === 'med' ? 'blue' : 'gray'}>
                          {task.priority.toUpperCase()}
                        </Badge>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {new Date(task.scheduled_date).toLocaleDateString('en-GB')} <br/>
                        {formatTime(task.scheduled_time)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-outline btn-sm" onClick={() => handleOpenEditModal(task)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTask(task.id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --- ADD/EDIT TASK MODAL --- */}
      {showModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', zIndex: 1000 
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', backgroundColor: '#fff', padding: '24px' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px' }}>
              {isEditing ? 'Edit Task' : 'Assign New Task'}
            </h3>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label className="form-label">Task Description / Title</label>
                <input className="form-input" required type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g., Clean the main milking parlor" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 15 }}>
                <div className="form-group">
                  <label className="form-label">Scheduled Date</label>
                  <input className="form-input" required type="date" name="scheduled_date" value={formData.scheduled_date} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time (Optional)</label>
                  <input className="form-input" type="time" name="scheduled_time" value={formData.scheduled_time} onChange={handleInputChange} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" name="category" value={formData.category} onChange={handleInputChange}>
                    <option value="Feeding">Feeding</option>
                    <option value="Milking">Milking</option>
                    <option value="Medical">Medical</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input" name="priority" value={formData.priority} onChange={handleInputChange}>
                    <option value="low">Low</option>
                    <option value="med">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{isEditing ? 'Update Task' : 'Assign Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskAllocationPage;