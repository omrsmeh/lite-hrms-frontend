import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== Employee API =====
export const getEmployees = () => api.get('/employees');
export const addEmployee = (data) => api.post('/employees', data);
export const deleteEmployee = (employeeId) => api.delete(`/employees/${employeeId}`);

// ===== Attendance API =====
export const markIn = (data) => api.post('/attendance/mark-in', data);
export const markOut = (data) => api.post('/attendance/mark-out', data);
export const markAbsent = (data) => api.post('/attendance/mark-absent', data);

export const getAttendanceByEmployee = (employeeId, date = null) => {
  const params = date ? { date } : {};
  return api.get(`/attendance/${employeeId}`, { params });
};
export const getAllAttendance = (date = null) => {
  const params = date ? { date } : {};
  return api.get('/attendance', { params });
};

// ===== Dashboard API =====
export const getDashboardSummary = (date = null) => {
  const params = date ? { date } : {};
  return api.get('/dashboard/summary', { params });
};

export default api;
