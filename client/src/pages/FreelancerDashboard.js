import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

function FreelancerDashboard() {
  const { user, fetchUser } = useAuth();
  const [bugs, setBugs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availabilityStatus, setAvailabilityStatus] = useState(user?.isAvailable || false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bugsRes, jobsRes] = await Promise.all([
        api.get('/bugs'),
        api.get('/jobs')
      ]);
      setBugs(bugsRes.data);
      setJobs(jobsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvailabilityChange = async (e) => {
    const isAvailable = e.target.checked;
    const status = isAvailable ? 'available' : 'busy';
    
    try {
      await api.put('/users/availability', { isAvailable, availabilityStatus: status });
      setAvailabilityStatus(isAvailable);
      await fetchUser();
    } catch (error) {
      console.error('Error updating availability:', error);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  const myBugs = bugs.filter(b => b.assignedTo === user?.id);
  const myJobs = jobs.filter(j => j.assignedTo === user?.id);
  const openBugs = myBugs.filter(b => b.status !== 'resolved').length;
  const openJobs = myJobs.filter(j => j.status !== 'completed').length;

  return (
    <div className="container">
      <h1>Freelancer Dashboard</h1>
      
      <div className="card">
        <h2>Availability Status</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={availabilityStatus}
              onChange={handleAvailabilityChange}
            />
            <span>I am available for new assignments</span>
          </label>
          <span className={`badge ${availabilityStatus ? 'badge-success' : 'badge-danger'}`}>
            {availabilityStatus ? 'Available' : 'Busy'}
          </span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>My Bugs</h3>
          <div className="value">{myBugs.length}</div>
        </div>
        <div className="stat-card">
          <h3>Open Bugs</h3>
          <div className="value">{openBugs}</div>
        </div>
        <div className="stat-card">
          <h3>My Jobs</h3>
          <div className="value">{myJobs.length}</div>
        </div>
        <div className="stat-card">
          <h3>Open Jobs</h3>
          <div className="value">{openJobs}</div>
        </div>
      </div>

      <div className="card">
        <h2>My Assigned Bugs</h2>
        {myBugs.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {myBugs.map((bug) => (
                <tr key={bug.id}>
                  <td>{bug.title}</td>
                  <td><span className={`badge badge-${bug.priority === 'high' ? 'danger' : bug.priority === 'medium' ? 'warning' : 'info'}`}>{bug.priority}</span></td>
                  <td><span className={`badge badge-${bug.status === 'resolved' ? 'success' : 'warning'}`}>{bug.status}</span></td>
                  <td>{new Date(bug.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No bugs assigned to you yet.</p>
        )}
      </div>

      <div className="card">
        <h2>My Assigned Jobs</h2>
        {myJobs.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {myJobs.map((job) => (
                <tr key={job.id}>
                  <td>{job.title}</td>
                  <td><span className={`badge badge-${job.priority === 'high' ? 'danger' : job.priority === 'medium' ? 'warning' : 'info'}`}>{job.priority}</span></td>
                  <td><span className={`badge badge-${job.status === 'completed' ? 'success' : 'warning'}`}>{job.status}</span></td>
                  <td>{job.deadline ? new Date(job.deadline).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No jobs assigned to you yet.</p>
        )}
      </div>

      <div className="card">
        <h2>Available Jobs</h2>
        {jobs.filter(j => j.status === 'open' && !j.assignedTo).length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Deadline</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {jobs.filter(j => j.status === 'open' && !j.assignedTo).map((job) => (
                <tr key={job.id}>
                  <td>{job.title}</td>
                  <td><span className={`badge badge-${job.priority === 'high' ? 'danger' : job.priority === 'medium' ? 'warning' : 'info'}`}>{job.priority}</span></td>
                  <td>{job.deadline ? new Date(job.deadline).toLocaleDateString() : '-'}</td>
                  <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No available jobs at the moment.</p>
        )}
      </div>
    </div>
  );
}

export default FreelancerDashboard;





