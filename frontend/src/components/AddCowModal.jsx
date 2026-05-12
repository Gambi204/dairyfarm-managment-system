import React, { useState } from 'react';
import api from '../services/api';

const AddCowModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    id: '', name: '', breed: 'Holstein', age: '', weight: '',
    calving_date: '', notes: '', health_score: 100, status: 'Healthy'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await api.post('/cows', formData);
      onSuccess(); // Triggers the parent component to re-fetch the data
      onClose();   // Closes the modal
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register cow.');
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') onClose(); }}>
      <div className="modal">
        <div className="modal-head">
          <div className="modal-title">Register New Cow</div>
          <button className="modal-close" onClick={onClose} type="button">✕</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div style={{ background: 'var(--red-50)', color: 'var(--red-600)', padding: 10, borderRadius: 6, marginBottom: 16, fontSize: 13 }}>{error}</div>}
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Cow ID</label>
                <input name="id" className="form-input" placeholder="e.g. MW-009" value={formData.id} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input name="name" className="form-input" placeholder="e.g. Bella" value={formData.name} onChange={handleChange} required />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Breed</label>
                <select name="breed" className="form-input" value={formData.breed} onChange={handleChange}>
                  {['Holstein', 'Jersey', 'Friesian', 'Ayrshire', 'Brown Swiss'].map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Age (Years)</label>
                <input type="number" name="age" className="form-input" placeholder="3" value={formData.age} onChange={handleChange} />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input type="number" name="weight" className="form-input" placeholder="480" value={formData.weight} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Calving Date</label>
                <input type="date" name="calving_date" className="form-input" value={formData.calving_date} onChange={handleChange} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Initial Health Score (%)</label>
                <input type="number" name="health_score" className="form-input" min="0" max="100" value={formData.health_score} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select name="status" className="form-input" value={formData.status} onChange={handleChange}>
                  <option value="Healthy">Healthy</option>
                  <option value="In Checkup">In Checkup</option>
                  <option value="In Treatment">In Treatment</option>
                </select>
              </div>
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Notes</label>
              <textarea name="notes" className="form-input" rows="2" placeholder="Any additional notes..." value={formData.notes} onChange={handleChange}></textarea>
            </div>
          </div>
          
          <div className="modal-foot">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={isLoading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Registering...' : '🐄 Register Cow'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCowModal;