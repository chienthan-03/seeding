import axios from "axios";

import type {
  Account,
  DashboardRecentItem,
  DashboardStats,
  Job,
  Template,
} from "@/types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  console.log(`[API] ${config.method?.toUpperCase()} ${config.url ?? ""}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    console.error("[API Error]", error);
    return Promise.reject(error);
  },
);

export const accountsApi = {
  getAll: () => api.get<Account[]>("/accounts"),
  getOne: (id: string) => api.get<Account>(`/accounts/${id}`),
  create: (data: Record<string, unknown>) =>
    api.post<Account>("/accounts", data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Account>(`/accounts/${id}`, data),
  delete: (id: string) => api.delete(`/accounts/${id}`),
  pause: (id: string) => api.patch<Account>(`/accounts/${id}/pause`),
  resume: (id: string) => api.patch<Account>(`/accounts/${id}/resume`),
};

export const jobsApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<Job[]>("/jobs", { params }),
  getOne: (id: string) => api.get(`/jobs/${id}`),
  create: (data: Record<string, unknown>) => api.post("/jobs", data),
  pause: (id: string) => api.patch(`/jobs/${id}/pause`),
  resume: (id: string) => api.patch(`/jobs/${id}/resume`),
  cancel: (id: string) => api.delete(`/jobs/${id}`),
};

export const templatesApi = {
  getAll: () => api.get<Template[]>("/templates"),
  create: (data: Record<string, unknown>) =>
    api.post<Template>("/templates", data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Template>(`/templates/${id}`, data),
  delete: (id: string) => api.delete(`/templates/${id}`),
};

export const proxiesApi = {
  getAll: () => api.get("/proxies"),
  create: (data: Record<string, unknown>) => api.post("/proxies", data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/proxies/${id}`, data),
  delete: (id: string) => api.delete(`/proxies/${id}`),
};

export const settingsApi = {
  getAll: () => api.get("/settings"),
  getByKey: (key: string) => api.get(`/settings/${key}`),
  upsert: (key: string, body: { value: unknown; description?: string }) =>
    api.put(`/settings/${key}`, body),
};

export const dashboardApi = {
  getStats: () => api.get<DashboardStats>("/dashboard/stats"),
  getRecent: (page = 1, pageSize = 10) =>
    api.get<{ data: DashboardRecentItem[]; totalCount: number }>(
      `/dashboard/recent?page=${page}&pageSize=${pageSize}`,
    ),
};

export default api;
