const BASE_URL = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API error');
  return data;
}

export const patientAPI = {
  getAll:  ()          => request('/patients'),
  getById: (id)        => request(`/patients/${id}`),
  create:  (body)      => request('/patients',       { method: 'POST',   body: JSON.stringify(body) }),
  update:  (id, body)  => request(`/patients/${id}`, { method: 'PUT',    body: JSON.stringify(body) }),
  remove:  (id)        => request(`/patients/${id}`, { method: 'DELETE' }),
};

export const doctorAPI = {
  getAll:  ()          => request('/doctors'),
  getById: (id)        => request(`/doctors/${id}`),
  create:  (body)      => request('/doctors',        { method: 'POST',   body: JSON.stringify(body) }),
  update:  (id, body)  => request(`/doctors/${id}`,  { method: 'PUT',    body: JSON.stringify(body) }),
  remove:  (id)        => request(`/doctors/${id}`,  { method: 'DELETE' }),
};

export const appointmentAPI = {
  getAll:       ()          => request('/appointments'),
  getById:      (id)        => request(`/appointments/${id}`),
  create:       (body)      => request('/appointments',        { method: 'POST',   body: JSON.stringify(body) }),
  update:       (id, body)  => request(`/appointments/${id}`,  { method: 'PUT',    body: JSON.stringify(body) }),
  updateStatus: (id, status)=> request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove:       (id)        => request(`/appointments/${id}`,  { method: 'DELETE' }),
};

export const recordAPI = {
  getAll:       ()          => request('/records'),
  getByPatient: (patientId) => request(`/records/patient/${patientId}`),
  create:       (body)      => request('/records',       { method: 'POST',   body: JSON.stringify(body) }),
  update:       (id, body)  => request(`/records/${id}`, { method: 'PUT',    body: JSON.stringify(body) }),
  remove:       (id)        => request(`/records/${id}`, { method: 'DELETE' }),
};

export const statsAPI = {
  get: () => request('/stats'),
};