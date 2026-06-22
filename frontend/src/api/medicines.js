import client from './axiosClient';

export const fetchMedicines = () => client.get('/medicines').then((r) => r.data.medicines);
export const createMedicine = (data) =>
  client.post('/medicines', data).then((r) => r.data.medicine);
export const updateMedicine = (id, data) =>
  client.put(`/medicines/${id}`, data).then((r) => r.data.medicine);
export const deleteMedicine = (id) => client.delete(`/medicines/${id}`);
export const refillMedicine = (id, amount) =>
  client.post(`/medicines/${id}/refill`, { amount }).then((r) => r.data.medicine);

export const fetchTodayDoses = () => client.get('/doses/today').then((r) => r.data.doses);
export const fetchDoseHistory = () => client.get('/doses/history').then((r) => r.data.doses);
export const markDoseTaken = (id) => client.post(`/doses/${id}/taken`).then((r) => r.data.dose);
export const snoozeDose = (id, minutes) =>
  client.post(`/doses/${id}/snooze`, { minutes }).then((r) => r.data.dose);
