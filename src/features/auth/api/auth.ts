import { api } from '@/config/client';
import type { AuthResponse, Language, LoginCredentials, RegisterData, Session, UpdateProfileInput, User } from '../types/auth';

export const login = (credentials: LoginCredentials) => api.post<AuthResponse>('/auth/login', credentials);
export const register = (data: RegisterData) => api.post<AuthResponse>('/auth/register', data);
export const logout = () => api.post<void>('/auth/logout');
export const getCurrentUser = () => api.get<User>('/auth');
export const updateProfile = (data: UpdateProfileInput) => api.patch<unknown>('/auth', data);
export const changePassword = (data: { currentPassword: string; newPassword: string }) => api.post<AuthResponse>('/auth/password', data);
export const deleteAccount = (password: string) => api.delete<void>('/auth', { password });

export const getSessions = async () => (await api.get<{ result: Session[] }>('/auth/sessions')).result;
export const endSession = (id: string) => api.delete<void>(`/auth/sessions/${id}`);

export const getLanguages = async () => (await api.get<{ result: Language[] }>('/languages')).result;
