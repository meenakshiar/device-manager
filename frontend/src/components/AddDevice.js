import React, { useState } from 'react';

const PLATFORMS = ['android', 'ios', 'web'];
const PLATFORM_ICONS = { android: '🤖', ios: '', web: '🌐' };

export default function AddDevice({ onAdd }) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Device name is required');
    if (!platform) return setError('Please select a platform');
    setLoading(true);
    try {
      await onAdd(name.trim(), platform);
      setName('');
      setPlatform('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-device-panel">
      <h2 className="panel-title">
        <span className="title-accent">+</span> Register Device
      </h2>
      <form onSubmit={handleSubmit} className="add-form">
        <div className="field">
          <label>Device Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. John's iPhone"
          />
        </div>
        <div className="field">
          <label>Platform</label>
          <div className="platform-selector">
            {PLATFORMS.map(p => (
              <button
                key={p}
                type="button"
                className={`platform-btn ${platform === p ? 'selected' : ''}`}
                onClick={() => setPlatform(p)}
              >
                <span>{PLATFORM_ICONS[p]}</span>
                <span>{p}</span>
              </button>
            ))}
          </div>
        </div>
        {error && <div className="error-banner">{error}</div>}
        {success && <div className="success-banner">✓ Device registered!</div>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Register Device'}
        </button>
      </form>
    </div>
  );
}
