import { request } from './api';

/** Employees: admin-panel accounts limited to the pages the main admin ticked. */

export interface AssignablePage {
  id: string;
  label: string;
  group: string;
  /** false for the older demo screens that have no backend yet */
  live: boolean;
}

export interface EmployeeRow {
  id: string;
  name: string;
  email: string;
  mobile: string;
  permissions: string[];
  isActive: boolean;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export const fetchAssignablePagesApi = () => request<AssignablePage[]>('/admin/employees/pages');
export const fetchEmployeesApi = () => request<EmployeeRow[]>('/admin/employees');
export const sendEmployeeEmailOtpApi = (email: string) =>
  request('/admin/employees/email-otp', { method: 'POST', body: { email } });
export const verifyEmployeeEmailOtpApi = (email: string, otp: string) =>
  request<never>('/admin/employees/email-otp/verify', { method: 'POST', body: { email, otp } }) as Promise<{
    success: boolean;
    message?: string;
    emailToken?: string;
  }>;
export const createEmployeeApi = (body: {
  name: string;
  email: string;
  mobile: string;
  password: string;
  permissions: string[];
  emailToken: string;
}) => request<EmployeeRow>('/admin/employees', { method: 'POST', body });
export const updateEmployeeApi = (
  id: string,
  body: Partial<{ name: string; mobile: string; permissions: string[]; isActive: boolean; password: string }>
) => request<EmployeeRow>(`/admin/employees/${encodeURIComponent(id)}`, { method: 'PUT', body });
export const deleteEmployeeApi = (id: string) => request(`/admin/employees/${encodeURIComponent(id)}`, { method: 'DELETE' });
