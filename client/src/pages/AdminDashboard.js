import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Dashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>
      
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Users</h3>
            <div className="value">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <h3>Companies</h3>
            <div className="value">{stats.totalCompanies}</div>
          </div>
          <div className="stat-card">
            <h3>Freelancers</h3>
            <div className="value">{stats.totalFreelancers}</div>
          </div>
          <div className="stat-card">
            <h3>Available Freelancers</h3>
            <div className="value">{stats.availableFreelancers}</div>
          </div>
          <div className="stat-card">
            <h3>Total Bugs</h3>
            <div className="value">{stats.totalBugs}</div>
          </div>
          <div className="stat-card">
            <h3>Open Bugs</h3>
            <div className="value">{stats.openBugs}</div>
          </div>
          <div className="stat-card">
            <h3>Resolved Bugs</h3>
            <div className="value">{stats.resolvedBugs}</div>
          </div>
          <div className="stat-card">
            <h3>Total Jobs</h3>
            <div className="value">{stats.totalJobs}</div>
          </div>
          <div className="stat-card">
            <h3>Open Jobs</h3>
            <div className="value">{stats.openJobs}</div>
          </div>
          <div className="stat-card">
            <h3>Completed Jobs</h3>
            <div className="value">{stats.completedJobs}</div>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Top Performers</h2>
        {stats?.topPerformers && stats.topPerformers.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Bugs Resolved</th>
                <th>Jobs Completed</th>
                <th>Total Tasks</th>
              </tr>
            </thead>
            <tbody>
              {stats.topPerformers.map((performer) => (
                <tr key={performer.id}>
                  <td>{performer.name}</td>
                  <td>{performer.email}</td>
                  <td>{performer.bugsResolved}</td>
                  <td>{performer.jobsCompleted}</td>
                  <td>{performer.totalTasks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No performance data available yet.</p>
        )}
      </div>

      <div className="card">
        <h2>All Users</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Company</th>
              <th>Bugs</th>
              <th>Jobs</th>
              <th>Resolved</th>
              <th>Completed</th>
              <th>Available</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td><span className="badge badge-primary">{user.role}</span></td>
                <td>{user.companyName || '-'}</td>
                <td>{user.bugsCount || 0}</td>
                <td>{user.jobsCount || 0}</td>
                <td>{user.resolvedBugs || 0}</td>
                <td>{user.completedJobs || 0}</td>
                <td>
                  {user.role === 'freelancer' && (
                    <span className={`badge ${user.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                      {user.isAvailable ? 'Available' : 'Busy'}
                    </span>
                  )}
                  {user.role !== 'freelancer' && '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;





