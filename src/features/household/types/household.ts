import type { Named } from '@/utils/names';

export type HouseholdRole = 'OWNER' | 'MEMBER';

export type HouseholdMember = {
  userId: string;
  role: HouseholdRole;
  user: { id: string; username: string };
};

export type Household = { id: string; name: string; members: HouseholdMember[] };

export type Invitation = {
  id: number;
  household: { id: string; name: string };
  user: { id: string; username: string };
  invitedBy: { id: string; username: string } | null;
};

export type Ustensil = Named & { id: number };
