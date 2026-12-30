import type { ReactNode } from 'react';
import './Message.css';

/** A short notice: an error, or something worth knowing. */
export function Message({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`message message-${tone}`}>
      {children}
    </div>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="loading">
      <span className="loading-ring" aria-hidden="true" />
      {children}
    </div>
  );
}
