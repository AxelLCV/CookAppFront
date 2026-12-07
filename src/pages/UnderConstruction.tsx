import { BarricadeIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import './UnderConstruction.css';

interface UnderConstructionProps {
  titleKey: string;
}

export function UnderConstruction({ titleKey }: UnderConstructionProps) {
  const { t } = useTranslation('common');

  return (
    <div className="under-construction-page">
      <h1 className="under-construction-title">{t(titleKey)}</h1>
      <div className="under-construction-content">
        <BarricadeIcon size={48} weight="light" />
        <p>{t('underConstruction.message')}</p>
      </div>
    </div>
  );
}
