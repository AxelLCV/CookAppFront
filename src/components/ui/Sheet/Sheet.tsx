import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '../IconButton/IconButton';
import './Sheet.css';

type SheetProps = { title: string; onClose: () => void; children: ReactNode };

/**
 * A panel that slides over the bottom of the screen. Mounted means open. It is
 * placed outside the page, so that it can hold a form even when opened from one.
 */
export function Sheet({ title, onClose, children }: SheetProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // The panel fills the dialog, so a press on the dialog itself is outside.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="sheet-panel">
        <div className="row-between">
          <h2>{title}</h2>
          <IconButton label={t('close')} variant="soft" onClick={onClose}>
            <XIcon size={20} weight="bold" />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>,
    document.body
  );
}
