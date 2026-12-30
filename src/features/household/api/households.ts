import { api } from '@/config/client';
import type { Household, HouseholdRole, Invitation, Ustensil } from '../types/household';

export const getMyHouseholds = async () => (await api.get<{ data: Household[] }>('/households')).data;
export const createHousehold = async (name: string) => (await api.post<{ result: Household }>('/households', { name })).result;
export const renameHousehold = (id: string, name: string) => api.patch<unknown>(`/households/${id}`, { name });
export const deleteHousehold = (id: string) => api.delete<void>(`/households/${id}`);

/** The household whose plan to show: for someone without one, a plan of their own. */
export const getPlanner = async () => (await api.get<{ result: { householdId: string; isPersonal: boolean } }>('/me/planner')).result;

export const updateMember = (id: string, userId: string, role: HouseholdRole) => api.patch<unknown>(`/households/${id}/members/${userId}`, { role });
export const removeMember = (id: string, userId: string) => api.delete<void>(`/households/${id}/members/${userId}`);

export const getMyInvitations = async () => (await api.get<{ data: Invitation[] }>('/households/invitations')).data;
export const acceptInvitation = (id: number) => api.post<unknown>(`/households/invitations/${id}/accept`);
export const declineInvitation = (id: number) => api.delete<void>(`/households/invitations/${id}`);

export const getInvitations = async (id: string) => (await api.get<{ data: Invitation[] }>(`/households/${id}/invitations`)).data;
export const invite = (id: string, username: string) => api.post<unknown>(`/households/${id}/invitations`, { username });
export const cancelInvitation = (id: string, invitationId: number) => api.delete<void>(`/households/${id}/invitations/${invitationId}`);

export const getAllUstensils = async () => (await api.get<{ result: Ustensil[] }>('/ustensils')).result;
export const getHouseholdUstensils = async (id: string) =>
  (await api.get<{ data: { ustensilId: number }[] }>(`/households/${id}/ustensils`)).data.map((item) => item.ustensilId);
export const addUstensil = (id: string, ustensilId: number) => api.post<unknown>(`/households/${id}/ustensils`, { ustensilId });
export const removeUstensil = (id: string, ustensilId: number) => api.delete<void>(`/households/${id}/ustensils/${ustensilId}`);
