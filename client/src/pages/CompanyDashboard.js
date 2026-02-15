import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Dashboard.css';

function CompanyDashboard() {
  const [bugs, setBugs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  const openBugs = bugs.filter(b => b.status === 'open').length;
  const resolvedBugs = bugs.filter(b => b.status === 'resolved').length;
  const openJobs = jobs.filter(j => j.status === 'open').length;
  const completedJobs = jobs.filter(j => j.status === 'completed').length;

  return (
    <div className="container">
      <h1>Company Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Bugs</h3>
          <div className="value">{bugs.length}</div>
        </div>
        <div className="stat-card">
          <h3>Open Bugs</h3>
          <div className="value">{openBugs}</div>
        </div>
        <div className="stat-card">
          <h3>Resolved Bugs</h3>
          <div className="value">{resolvedBugs}</div>
        </div>
        <div className="stat-card">
          <h3>Total Jobs</h3>
          <div className="value">{jobs.length}</div>
        </div>
        <div className="stat-card">
          <h3>Open Jobs</h3>
          <div className="value">{openJobs}</div>
        </div>
        <div className="stat-card">
          <h3>Completed Jobs</h3>
          <div className="value">{completedJobs}</div>
        </div>
      </div>

      <div className="card">
        <h2>Recent Bugs</h2>
        {bugs.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {bugs.slice(0, 5).map((bug) => (
                <tr key={bug.id}>
                  <td>{bug.title}</td>
                  <td><span className={`badge badge-${bug.priority === 'high' ? 'danger' : bug.priority === 'medium' ? 'warning' : 'info'}`}>{bug.priority}</span></td>
                  <td><span className={`badge badge-${bug.status === 'resolved' ? 'success' : 'warning'}`}>{bug.status}</span></td>
                  <td>{bug.assignedToName || 'Unassigned'}</td>
                  <td>{new Date(bug.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No bugs yet. Create your first bug!</p>
        )}
      </div>

      <div className="card">
        <h2>Recent Jobs</h2>
        {jobs.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {jobs.slice(0, 5).map((job) => (
                <tr key={job.id}>
                  <td>{job.title}</td>
                  <td><span className={`badge badge-${job.priority === 'high' ? 'danger' : job.priority === 'medium' ? 'warning' : 'info'}`}>{job.priority}</span></td>
                  <td><span className={`badge badge-${job.status === 'completed' ? 'success' : 'warning'}`}>{job.status}</span></td>
                  <td>{job.assignedToName || 'Unassigned'}</td>
                  <td>{job.deadline ? new Date(job.deadline).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No jobs yet. Create your first job!</p>
        )}
      </div>
    </div>
  );
}

export default CompanyDashboard;





