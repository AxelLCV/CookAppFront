import type { ReactNode } from 'react';
import { CaretRightIcon } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import './ListRow.css';

type ListRowProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** On the right: a quantity, a button... */
  detail?: ReactNode;
  /** The whole line leads somewhere, or does something. */
  to?: string;
  onClick?: () => void;
};

/** One line of a list. With `to` or `onClick`, the whole line can be pressed. */
export function ListRow({ title, subtitle, detail, to, onClick }: ListRowProps) {
  const isMenu = Boolean(to || onClick) && subtitle !== undefined;
  const content = (
    <>
      <span className="grow">
        <span className={subtitle === undefined ? undefined : 'list-row-title'}>{title}</span>
        {subtitle && <span className="list-row-subtitle">{subtitle}</span>}
      </span>
      {detail && <span className="list-row-detail">{detail}</span>}
      {isMenu && <CaretRightIcon size={22} weight="bold" className="list-row-arrow" />}
    </>
  );
  const className = `list-row${subtitle === undefined ? '' : ' list-row-tall'}`;
  if (to) return <Link to={to} className={className}>{content}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={className}>{content}</button>;
  return <div className={className}>{content}</div>;
}
