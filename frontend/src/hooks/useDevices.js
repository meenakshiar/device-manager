import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

export function useDevices() {
  const [devices, setDevices] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    platform: '',
    name: '',
    sortBy: 'created_at',
    sortOrder: 'desc',
    page: 1,
  });

  const fetchDevices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getDevices(filters);
      setDevices(data.devices);
      setPagination(data.pagination);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchDevices(); }, [fetchDevices]);

  const updateFilter = (key, value) =>
    setFilters(prev => ({ ...prev, [key]: value, page: key !== 'page' ? 1 : value }));

  const addDevice = async (name, platform) => {
    const device = await api.addDevice(name, platform);
    fetchDevices();
    return device;
  };

  const removeDevice = async (id) => {
    await api.deleteDevice(id);
    fetchDevices();
  };

  return { devices, pagination, loading, error, filters, updateFilter, addDevice, removeDevice, refresh: fetchDevices };
}
