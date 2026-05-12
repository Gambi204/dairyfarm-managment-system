import React, { useState } from 'react';
import AddUserModal from '../components/AddUserModal'; // Importing the modal

// Simulating the currently logged-in admin (you will pass this as a prop later)
const currentUser = { id: 1, role: 'Admin' }; 

const UserManagement = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Database state simulating what you pull from your backend
  const [users, setUsers] = useState([
    { id: 1, name: "Admin User", email: "admin@agriscan.com", role: "Admin", status: "Active" },
    { id: 2, name: "Farm Worker 1", email: "worker1@agriscan.com", role: "Employee", status: "Active" }
  ]);

  // --- HANDLERS ---
  const handleSaveNewUser = (newUserData) => {
    // Construct the new record to perfectly match the table columns
    const newUserRecord = {
      id: Date.now(), // Fake ID for frontend testing
      name: newUserData.name,
      email: newUserData.email,
      role: newUserData.role,
      status: "Active" // Default to active
    };
    
    setUsers([...users, newUserRecord]);
    setIsModalOpen(false);
  };

  const handleToggleStatus = (userId) => {
    if (userId === currentUser.id) {
        alert("Action denied: You cannot change your own admin status.");
        return;
    }
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: user.status === "Active" ? "Inactive" : "Active" } : user
    ));
  };

  const handleDeleteUser = (userId) => {
    if (userId === currentUser.id) {
      alert("Action denied: You cannot delete your own admin account.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this user? This cannot be undone.")) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
        
        {/* Only Admin sees this button */}
        {currentUser.role === 'Admin' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 transition"
          >
            + Register New User
          </button>
        )}
      </div>

      {/* Main Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b-2 border-gray-200">
              <th className="p-3 font-semibold text-gray-700">Name</th>
              <th className="p-3 font-semibold text-gray-700">Email</th>
              <th className="p-3 font-semibold text-gray-700">Role</th>
              <th className="p-3 font-semibold text-gray-700">Status</th>
              <th className="p-3 font-semibold text-gray-700 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-b hover:bg-gray-50 transition">
                <td className="p-3">{user.name}</td>
                <td className="p-3 text-gray-600">{user.email}</td>
                <td className="p-3 font-medium">{user.role}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {user.status}
                  </span>
                </td>
                <td className="p-3 flex justify-center gap-2">
                  <button 
                    onClick={() => handleToggleStatus(user.id)}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                  >
                    {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(user.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Render the external Modal component */}
      <AddUserModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveNewUser} 
      />
    </div>
  );
};

export default UserManagement;