import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CaretLeftIcon } from '@phosphor-icons/react';
import './Screen.css';

type ScreenProps = {
  /** accent: yellow with red titles. primary: red with yellow titles, for the steps of a task. */
  tone?: 'accent' | 'primary';
  title?: ReactNode;
  subtitle?: ReactNode;
  back?: { label: string; to?: string; onClick?: () => void };
  /** Top right of the header. */
  actions?: ReactNode;
  /** Before the title: a photo, a line of days... */
  media?: ReactNode;
  /** After the title: a search field, the main buttons... */
  header?: ReactNode;
  children?: ReactNode;
  /** A yellow panel that closes the screen. */
  footer?: ReactNode;
};

/** The frame of every screen: a coloured header with round corners, then the content. */
export function Screen({ tone = 'accent', title, subtitle, back, actions, media, header, children, footer }: ScreenProps) {
  const backContent = back && (
    <>
      <CaretLeftIcon size={22} weight="bold" />
      {back.label}
    </>
  );
  return (
    <div className="screen">
      <header className={`screen-header screen-header-${tone} on-colour`}>
        <div className="screen-width screen-header-content">
          {back && (
            <div className="row-between">
              {back.to ? (
                <Link to={back.to} className="screen-back">{backContent}</Link>
              ) : (
                <button type="button" onClick={back.onClick} className="screen-back">{backContent}</button>
              )}
              {actions && <div className="row">{actions}</div>}
            </div>
          )}
          {media}
          {title && (
            <div className="row-between">
              <div className="grow">
                <h1>{title}</h1>
                {subtitle && <div className="screen-subtitle">{subtitle}</div>}
              </div>
              {!back && actions && <div className="row">{actions}</div>}
            </div>
          )}
          {header}
        </div>
      </header>
      <main className="screen-width screen-content stack-lg">{children}</main>
      {footer && (
        <div className="screen-footer on-colour">
          <div className="screen-width stack">{footer}</div>
        </div>
      )}
    </div>
  );
}
