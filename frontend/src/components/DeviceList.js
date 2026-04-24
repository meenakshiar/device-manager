import React, { useState } from 'react';

const PLATFORM_ICONS = { android: '🤖', ios: '', web: '🌐' };
const PLATFORM_COLORS = { android: '#3ddc84', ios: '#555', web: '#0070f3' };

export default function DeviceList({ devices, pagination, filters, onFilterChange, onDelete, loading }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this device?')) return;
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (iso) => new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="device-list-panel">
      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <h2 className="panel-title">Devices <span className="count-badge">{pagination.total}</span></h2>
        </div>
        <div className="toolbar-right">
          <input
            className="search-input"
            type="text"
            placeholder="Search by name…"
            value={filters.name}
            onChange={e => onFilterChange('name', e.target.value)}
          />
          <select
            className="filter-select"
            value={filters.platform}
            onChange={e => onFilterChange('platform', e.target.value)}
          >
            <option value="">All platforms</option>
            <option value="android">🤖 Android</option>
            <option value="ios"> iOS</option>
            <option value="web">🌐 Web</option>
          </select>
          <select
            className="filter-select"
            value={`${filters.sortBy}:${filters.sortOrder}`}
            onChange={e => {
              const [sortBy, sortOrder] = e.target.value.split(':');
              onFilterChange('sortBy', sortBy);
              setTimeout(() => onFilterChange('sortOrder', sortOrder), 0);
            }}
          >
            <option value="created_at:desc">Newest first</option>
            <option value="created_at:asc">Oldest first</option>
            <option value="name:asc">Name A–Z</option>
            <option value="name:desc">Name Z–A</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="loading-state">
            <div className="spinner large" />
            <p>Loading devices…</p>
          </div>
        ) : devices.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>No devices found</p>
            <small>Register your first device using the panel on the left</small>
          </div>
        ) : (
          <table className="device-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Platform</th>
                <th>ID</th>
                <th>Registered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {devices.map(device => (
                <tr key={device.id} className={deletingId === device.id ? 'deleting' : ''}>
                  <td className="device-name">{device.name}</td>
                  <td>
                    <span
                      className="platform-tag"
                      style={{ '--tag-color': PLATFORM_COLORS[device.platform] }}
                    >
                      {PLATFORM_ICONS[device.platform]} {device.platform}
                    </span>
                  </td>
                  <td className="device-id">{device.id.slice(0, 8)}…</td>
                  <td className="device-date">{formatDate(device.created_at)}</td>
                  <td>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(device.id)}
                      disabled={deletingId === device.id}
                      title="Remove device"
                    >
                      {deletingId === device.id ? <span className="spinner small" /> : '✕'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={filters.page <= 1}
            onClick={() => onFilterChange('page', filters.page - 1)}
          >
            ← Prev
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            className="page-btn"
            disabled={filters.page >= pagination.totalPages}
            onClick={() => onFilterChange('page', filters.page + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
