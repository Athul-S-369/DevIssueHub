import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BugModal from '../components/BugModal';
import './Bugs.css';

function Bugs() {
  const { user } = useAuth();
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBug, setEditingBug] = useState(null);
  const [freelancers, setFreelancers] = useState([]);

  useEffect(() => {
    fetchBugs();
    if (user?.role === 'company' || user?.role === 'admin') {
      fetchFreelancers();
    }
  }, [user]);

  const fetchBugs = async () => {
    try {
      const response = await api.get('/bugs');
      setBugs(response.data);
    } catch (error) {
      console.error('Error fetching bugs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFreelancers = async () => {
    try {
      const response = await api.get('/market/freelancers');
      setFreelancers(response.data);
    } catch (error) {
      console.error('Error fetching freelancers:', error);
    }
  };

  const handleCreate = () => {
    setEditingBug(null);
    setShowModal(true);
  };

  const handleEdit = (bug) => {
    setEditingBug(bug);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this bug?')) {
      try {
        await api.delete(`/bugs/${id}`);
        fetchBugs();
      } catch (error) {
        console.error('Error deleting bug:', error);
        alert('Failed to delete bug');
      }
    }
  };

  const handleStatusChange = async (bug, newStatus) => {
    try {
      await api.put(`/bugs/${bug.id}`, { ...bug, status: newStatus });
      fetchBugs();
    } catch (error) {
      console.error('Error updating bug:', error);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingBug(null);
    fetchBugs();
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'resolved': return 'badge-success';
      case 'in-progress': return 'badge-info';
      case 'open': return 'badge-warning';
      default: return 'badge-secondary';
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'high': return 'badge-danger';
      case 'medium': return 'badge-warning';
      case 'low': return 'badge-info';
      default: return 'badge-secondary';
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Bug Tracking</h1>
        {(user?.role === 'company' || user?.role === 'admin') && (
          <button onClick={handleCreate} className="btn btn-primary">
            Create New Bug
          </button>
        )}
      </div>

      <div className="card">
        {bugs.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bugs.map((bug) => (
                <tr key={bug.id}>
                  <td><strong>{bug.title}</strong></td>
                  <td className="description-cell">{bug.description}</td>
                  <td>
                    <span className={`badge ${getPriorityBadgeClass(bug.priority)}`}>
                      {bug.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(bug.status)}`}>
                      {bug.status}
                    </span>
                  </td>
                  <td>{bug.assignedToName || 'Unassigned'}</td>
                  <td>{new Date(bug.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      {(user?.role === 'company' || user?.role === 'admin' || bug.assignedTo === user?.id) && (
                        <>
                          <button
                            onClick={() => handleEdit(bug)}
                            className="btn btn-small btn-secondary"
                          >
                            Edit
                          </button>
                          {bug.status !== 'resolved' && (
                            <button
                              onClick={() => handleStatusChange(bug, 'resolved')}
                              className="btn btn-small btn-success"
                            >
                              Resolve
                            </button>
                          )}
                          {(user?.role === 'company' || user?.role === 'admin') && (
                            <button
                              onClick={() => handleDelete(bug.id)}
                              className="btn btn-small btn-danger"
                            >
                              Delete
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No bugs found. Create your first bug!</p>
        )}
      </div>

      {showModal && (
        <BugModal
          bug={editingBug}
          freelancers={freelancers}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default Bugs;





