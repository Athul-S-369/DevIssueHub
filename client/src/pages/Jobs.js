import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import JobModal from '../components/JobModal';
import './Jobs.css';

function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [freelancers, setFreelancers] = useState([]);

  useEffect(() => {
    fetchJobs();
    if (user?.role === 'company' || user?.role === 'admin') {
      fetchFreelancers();
    }
  }, [user]);

  const fetchJobs = async () => {
    try {
      const response = await api.get('/jobs');
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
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
    setEditingJob(null);
    setShowModal(true);
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await api.delete(`/jobs/${id}`);
        fetchJobs();
      } catch (error) {
        console.error('Error deleting job:', error);
        alert('Failed to delete job');
      }
    }
  };

  const handleStatusChange = async (job, newStatus) => {
    try {
      await api.put(`/jobs/${job.id}`, { ...job, status: newStatus });
      fetchJobs();
    } catch (error) {
      console.error('Error updating job:', error);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingJob(null);
    fetchJobs();
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'completed': return 'badge-success';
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
        <h1>Job Management</h1>
        {(user?.role === 'company' || user?.role === 'admin') && (
          <button onClick={handleCreate} className="btn btn-primary">
            Create New Job
          </button>
        )}
      </div>

      <div className="card">
        {jobs.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Deadline</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td><strong>{job.title}</strong></td>
                  <td className="description-cell">{job.description}</td>
                  <td>
                    <span className={`badge ${getPriorityBadgeClass(job.priority)}`}>
                      {job.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(job.status)}`}>
                      {job.status}
                    </span>
                  </td>
                  <td>{job.assignedToName || 'Unassigned'}</td>
                  <td>{job.deadline ? new Date(job.deadline).toLocaleDateString() : '-'}</td>
                  <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      {(user?.role === 'company' || user?.role === 'admin' || job.assignedTo === user?.id) && (
                        <>
                          <button
                            onClick={() => handleEdit(job)}
                            className="btn btn-small btn-secondary"
                          >
                            Edit
                          </button>
                          {job.status !== 'completed' && (
                            <button
                              onClick={() => handleStatusChange(job, 'completed')}
                              className="btn btn-small btn-success"
                            >
                              Complete
                            </button>
                          )}
                          {(user?.role === 'company' || user?.role === 'admin') && (
                            <button
                              onClick={() => handleDelete(job.id)}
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
          <p>No jobs found. Create your first job!</p>
        )}
      </div>

      {showModal && (
        <JobModal
          job={editingJob}
          freelancers={freelancers}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default Jobs;





