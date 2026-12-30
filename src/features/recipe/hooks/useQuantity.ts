import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { nameOf, type Named } from '@/utils/names';

/** "1,5 kg", in the language of the app. Pieces are only counted: "6". */
export function useQuantity() {
  const { i18n } = useTranslation();
  return useCallback(
    (quantity: number | null, unit?: (Named & { code?: string | null }) | null, scale = 1): string => {
      if (quantity === null) return '';
      const value = quantity * scale;
      const text = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: value < 10 ? 2 : 0 }).format(value);
      const name = unit?.code === 'piece' ? '' : nameOf(unit);
      return name ? `${text} ${name}` : text;
    },
    [i18n.language]
  );
}
