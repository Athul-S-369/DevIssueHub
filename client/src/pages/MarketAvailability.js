import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './MarketAvailability.css';

function MarketAvailability() {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      const response = await api.get('/market/availability');
      setFreelancers(response.data);
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  const filteredFreelancers = filter === 'all' 
    ? freelancers 
    : filter === 'available' 
    ? freelancers.filter(f => f.isAvailable)
    : freelancers.filter(f => !f.isAvailable);

  return (
    <div className="container">
      <h1>Market Availability</h1>
      
      <div className="card">
        <div className="filter-section">
          <label>Filter: </label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Freelancers</option>
            <option value="available">Available Only</option>
            <option value="busy">Busy Only</option>
          </select>
        </div>

        {filteredFreelancers.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Availability</th>
                <th>Status</th>
                <th>Current Bugs</th>
                <th>Current Jobs</th>
                <th>Total Completed</th>
              </tr>
            </thead>
            <tbody>
              {filteredFreelancers.map((freelancer) => (
                <tr key={freelancer.id}>
                  <td><strong>{freelancer.name}</strong></td>
                  <td>{freelancer.email}</td>
                  <td>
                    <span className={`badge ${freelancer.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                      {freelancer.isAvailable ? 'Available' : 'Busy'}
                    </span>
                  </td>
                  <td>{freelancer.availabilityStatus || '-'}</td>
                  <td>{freelancer.currentBugs}</td>
                  <td>{freelancer.currentJobs}</td>
                  <td>{freelancer.totalCompleted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No freelancers found.</p>
        )}
      </div>

      <div className="card">
        <h2>Market Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Freelancers</h3>
            <div className="value">{freelancers.length}</div>
          </div>
          <div className="stat-card">
            <h3>Available</h3>
            <div className="value">{freelancers.filter(f => f.isAvailable).length}</div>
          </div>
          <div className="stat-card">
            <h3>Busy</h3>
            <div className="value">{freelancers.filter(f => !f.isAvailable).length}</div>
          </div>
          <div className="stat-card">
            <h3>Average Workload</h3>
            <div className="value">
              {freelancers.length > 0
                ? Math.round(
                    freelancers.reduce((sum, f) => sum + f.currentBugs + f.currentJobs, 0) /
                      freelancers.length
                  )
                : 0}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarketAvailability;





