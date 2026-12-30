import { api, toQuery } from '@/config/client';
import type { Named } from '@/utils/names';

// What recipes are made of. Everyone reads these lists, only admins add to them.
export type CatalogueItem = Named & { id: number };
export type UnitType = 'WEIGHT' | 'VOLUME' | 'QUANTITY';
export type Unit = CatalogueItem & { type: UnitType; code: string | null };

const list = async <T>(path: string) => (await api.get<{ result: T[] }>(path)).result;
const create = async <T>(path: string, data: object) => (await api.post<{ result: T }>(path, data)).result;

export const searchIngredients = (search: string) => list<CatalogueItem>(`/ingredients${toQuery({ search, limit: 20 })}`);
export const getUnits = () => list<Unit>('/units');
export const getDepartments = () => list<CatalogueItem>('/departments');
export const getTags = () => list<CatalogueItem>('/tags');

export const createIngredient = (data: { name: string; departmentId: number }) => create<CatalogueItem>('/ingredients', data);
