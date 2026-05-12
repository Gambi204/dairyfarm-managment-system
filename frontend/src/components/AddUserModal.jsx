import React, { useState } from 'react';

const AddUserModal = ({ isOpen, onClose, onSave }) => {
  // The state aligns perfectly with the table columns
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Employee', // Default dropdown value
    password: ''
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    // Reset form after saving
    setFormData({ name: '', email: '', role: 'Employee', password: '' });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg">
        <h3 className="text-xl font-bold mb-4 text-gray-800">Register New User</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Name Input */}
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input 
              type="text" name="name" value={formData.name} onChange={handleChange}
              className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500" required
            />
          </div>
          
          {/* 2. Email Input */}
          <div>
            <label className="block text-sm font-medium mb-1">Email Address</label>
            <input 
              type="email" name="email" value={formData.email} onChange={handleChange}
              className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500" required
            />
          </div>

          {/* 3. Role Dropdown (Ensures strict role assignment) */}
          <div>
            <label className="block text-sm font-medium mb-1">Assign Role</label>
            <select 
              name="role" value={formData.role} onChange={handleChange}
              className="w-full border p-2 rounded bg-white focus:ring-2 focus:ring-green-500"
            >
              <option value="Employee">Employee</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
            </select>
          </div>

          {/* 4. Temporary Password */}
          <div>
            <label className="block text-sm font-medium mb-1">Temporary Password</label>
            <input 
              type="password" name="password" value={formData.password} onChange={handleChange}
              className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500" required
            />
            <p className="text-xs text-gray-500 mt-1">User must change this on first login.</p>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t mt-6">
            <button 
              type="button" onClick={onClose}
              className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              Register User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserModal;