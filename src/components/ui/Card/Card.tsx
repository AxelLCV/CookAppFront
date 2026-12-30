import type { ReactNode } from 'react';
import './Card.css';

export function Card({ tone = 'accent', children }: { tone?: 'accent' | 'soft'; children: ReactNode }) {
  return <div className={`card card-${tone} on-colour`}>{children}</div>;
}
