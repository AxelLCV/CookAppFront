import type { ReactNode } from 'react';
import { RoundPhoto } from '@/components/ui';
import './ReminderBar.css';

type ReminderBarProps = { overline: string; title: string; detail?: string; image?: string; action?: ReactNode };

/** Stays at the top while something is unfinished, whatever the screen. */
export function ReminderBar({ overline, title, detail, image, action }: ReminderBarProps) {
  return (
    <div role="status" className="reminder-bar on-colour">
      <div className="screen-width row">
        <RoundPhoto src={image} size={56} line="white" />
        <div className="grow">
          <div className="reminder-bar-small">{overline}</div>
          <b>{title}</b>
          {detail && <div className="reminder-bar-small">{detail}</div>}
        </div>
        {action}
      </div>
    </div>
  );
}
