const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json()
    : { detail: await res.text() };

  if (!res.ok) {
    throw new Error(data.detail || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),

  vectorOperations: (payload) =>
    request('/api/vector/operations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  linearCombination: (payload) =>
    request('/api/vector/linear-combination', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  analyzeIndependence: (payload) =>
    request('/api/independence/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  calculateBasis: (payload) =>
    request('/api/basis/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getSampleSensorData: () => request('/api/sensor/sample'),

  uploadSensorCsv: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/sensor/upload', {
      method: 'POST',
      body: formData,
    });
  },

  analyzeSensorData: (payload) =>
    request('/api/sensor/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
