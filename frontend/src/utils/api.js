const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: token } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    const message = data.error || (data.errors && data.errors[0]?.msg) || 'Something went wrong';
    throw new Error(message);
  }
  return data;
}

export const api = {
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  getDevices: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined))
    ).toString();
    return request(`/devices${qs ? `?${qs}` : ''}`);
  },

  addDevice: (name, platform) =>
    request('/devices', { method: 'POST', body: JSON.stringify({ name, platform }) }),

  deleteDevice: (id) =>
    request(`/devices/${id}`, { method: 'DELETE' }),
};
