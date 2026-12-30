import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './Button.css';

type Look = {
  variant?: 'primary' | 'outline' | 'soft' | 'accent' | 'plain';
  /** lg: main action of a screen. md: side by side. sm: small pill next to a text. */
  size?: 'lg' | 'md' | 'sm';
  /** Shares the width of its row with its neighbours. */
  grow?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonProps = Look & { busy?: boolean; to?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;
type LinkProps = Look & { to: string; replace?: boolean };

/** A button, or a link that looks like one when it has a `to`. */
export function Button(props: ButtonProps | LinkProps) {
  const { variant = 'primary', size = 'lg', grow = false, className = '', children, ...rest } = props;
  const classes = `button button-${variant} button-${size}${grow ? ' grow' : ''} ${className}`.trim();

  if (rest.to !== undefined) {
    return (
      <Link to={rest.to} replace={rest.replace} className={classes}>
        {children}
      </Link>
    );
  }
  const { busy = false, disabled, type = 'button', ...attributes } = rest;
  return (
    <button {...attributes} type={type} disabled={disabled || busy} aria-busy={busy || undefined} className={classes}>
      {children}
    </button>
  );
}
