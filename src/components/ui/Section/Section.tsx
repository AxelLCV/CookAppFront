import type { ReactNode } from 'react';

type SectionProps = { title: ReactNode; action?: ReactNode; children: ReactNode; id?: string };

export function Section({ title, action, children, id }: SectionProps) {
  return (
    <section id={id} className="stack">
      <div className="row-between">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
