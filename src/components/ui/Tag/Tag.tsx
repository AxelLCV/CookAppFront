import type { ReactNode } from 'react';
import './Tag.css';

export function Tag({ tone = 'accent', children }: { tone?: 'accent' | 'warning'; children: ReactNode }) {
  return <span className={`tag tag-${tone}`}>{children}</span>;
}
