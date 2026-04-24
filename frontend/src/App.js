import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import AddDevice from './components/AddDevice';
import DeviceList from './components/DeviceList';
import { useDevices } from './hooks/useDevices';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    if (token && username) setUser(username);
  }, []);

  const handleLogin = (username) => setUser(username);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return <Dashboard user={user} onLogout={handleLogout} />;
}

function Dashboard({ user, onLogout }) {
  const { devices, pagination, loading, error, filters, updateFilter, addDevice, removeDevice } = useDevices();

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <span className="brand-icon">⬡</span>
          <span className="brand-name">DeviceHub</span>
        </div>
        <div className="header-right">
          <span className="user-pill">👤 {user}</span>
          <button className="btn-logout" onClick={onLogout}>Sign Out</button>
        </div>
      </header>

      {error && <div className="global-error">{error}</div>}

      <main className="dashboard">
        <aside className="sidebar">
          <AddDevice onAdd={addDevice} />
          <div className="stats-card">
            <h3>Stats</h3>
            <div className="stat-row">
              <span>Total</span>
              <strong>{pagination.total}</strong>
            </div>
            {['android', 'ios', 'web'].map(p => (
              <div key={p} className="stat-row">
                <span style={{ textTransform: 'capitalize' }}>{p}</span>
                <strong>{devices.filter(d => d.platform === p).length}</strong>
              </div>
            ))}
          </div>
        </aside>
        <section className="main-content">
          <DeviceList
            devices={devices}
            pagination={pagination}
            filters={filters}
            onFilterChange={updateFilter}
            onDelete={removeDevice}
            loading={loading}
          />
        </section>
      </main>
    </div>
  );
}
