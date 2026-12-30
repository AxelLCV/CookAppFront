export type Review = { userId: string; note: number; description: string; user: { id: string; username: string } };
export type ReviewsPage = { data: Review[]; meta: { total: number; average: number | null } };
