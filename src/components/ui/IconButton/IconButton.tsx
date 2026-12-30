import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './IconButton.css';

type Look = { label: string; variant?: 'primary' | 'soft' | 'plain' | 'ghost'; children: ReactNode };
type IconButtonProps = Look &
  (({ to: string }) | ({ to?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>));

/** A round button that only shows an icon: `label` says what it does. */
export function IconButton(props: IconButtonProps) {
  const { label, variant = 'plain', children, ...rest } = props;
  const classes = `icon-button icon-button-${variant}`;
  if (rest.to !== undefined) {
    return (
      <Link to={rest.to} aria-label={label} className={classes}>
        {children}
      </Link>
    );
  }
  const attributes = rest;
  return (
    <button type="button" {...attributes} aria-label={label} className={classes}>
      {children}
    </button>
  );
}
