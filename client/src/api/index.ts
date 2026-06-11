import axios from 'axios';
import type { Child, Assignment, ReminderConfig, ReminderLog } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

// Children
export const getChildren = () => api.get<Child[]>('/children').then(r => r.data);
export const createChild = (data: Partial<Child>) => api.post<Child>('/children', data).then(r => r.data);
export const updateChild = (id: number, data: Partial<Child>) => api.put<Child>(`/children/${id}`, data).then(r => r.data);
export const deleteChild = (id: number) => api.delete(`/children/${id}`).then(r => r.data);

// Assignments
export const getAssignments = (childId?: number) => {
  const params = childId ? { child_id: childId } : {};
  return api.get<Assignment[]>('/assignments', { params }).then(r => r.data);
};
export const createAssignment = (data: Partial<Assignment>) => api.post<Assignment>('/assignments', data).then(r => r.data);
export const completeAssignment = (id: number) => api.patch<Assignment>(`/assignments/${id}/complete`).then(r => r.data);
export const reopenAssignment = (id: number) => api.patch<Assignment>(`/assignments/${id}/reopen`).then(r => r.data);
export const deleteAssignment = (id: number) => api.delete(`/assignments/${id}`).then(r => r.data);

// Reminders
export const getReminderConfigs = (childId?: number) => {
  const params = childId ? { child_id: childId } : {};
  return api.get<ReminderConfig[]>('/reminders/configs', { params }).then(r => r.data);
};
export const createReminderConfig = (data: Partial<ReminderConfig>) => api.post<ReminderConfig>('/reminders/configs', data).then(r => r.data);
export const updateReminderConfig = (id: number, data: Partial<ReminderConfig>) => api.put<ReminderConfig>(`/reminders/configs/${id}`, data).then(r => r.data);
export const deleteReminderConfig = (id: number) => api.delete(`/reminders/configs/${id}`).then(r => r.data);
export const getReminderLogs = (childId?: number, limit = 50) => {
  const params: any = { limit };
  if (childId) params.child_id = childId;
  return api.get<ReminderLog[]>('/reminders/logs', { params }).then(r => r.data);
};
export const triggerReminder = (configId: number) =>
  api.post<{ success: boolean; message: string }>(`/reminders/trigger/${configId}`).then(r => r.data);
