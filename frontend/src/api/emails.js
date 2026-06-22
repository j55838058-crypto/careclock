import client from './axiosClient';

export const fetchEmailTasks = () => client.get('/emails').then((r) => r.data.tasks);
export const createEmailTask = (data) =>
  client.post('/emails', data).then((r) => r.data.task);
export const updateEmailTask = (id, data) =>
  client.put(`/emails/${id}`, data).then((r) => r.data.task);
export const deleteEmailTask = (id) => client.delete(`/emails/${id}`);
export const fetchEmailHistory = () => client.get('/emails/history').then((r) => r.data.logs);
