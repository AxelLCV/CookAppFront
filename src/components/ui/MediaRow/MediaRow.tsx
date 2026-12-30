import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RoundPhoto } from '../RoundPhoto/RoundPhoto';
import './MediaRow.css';

type MediaRowProps = {
  title: string;
  image?: string | null;
  isEmpty?: boolean;
  photoSize?: number;
  /** Where the photo and the text lead. */
  to?: string;
  /** Above the title, e.g. "Lunch for 2". */
  overline?: ReactNode;
  /** Lines and tags below the title. */
  children?: ReactNode;
  /** On the right, e.g. a button: kept out of the link. */
  action?: ReactNode;
};

/** Round photo on the left, description on the right: recipes and meals alike. */
export function MediaRow({ title, image, isEmpty, photoSize = 64, to, overline, children, action }: MediaRowProps) {
  const photo = <RoundPhoto src={image} size={photoSize} isEmpty={isEmpty} />;
  return (
    <div className={`media-row${photoSize > 80 ? ' media-row-large' : ''}`}>
      {to ? <Link to={to} tabIndex={-1} aria-hidden="true">{photo}</Link> : photo}
      <div className="media-row-text">
        {overline && <div className="media-row-overline">{overline}</div>}
        <div className="media-row-title">{to ? <Link to={to}>{title}</Link> : title}</div>
        {children}
      </div>
      {action}
    </div>
  );
}
