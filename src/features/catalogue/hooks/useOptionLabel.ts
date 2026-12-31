import { useTranslation } from 'react-i18next';

/** The name of a fixed choice: a kind of unit, an allergen, a month... */
export function useOptionLabel() {
  const { t, i18n } = useTranslation('catalogue');
  return (key: string, value: string | number): string => {
    if (key === 'allergens') return t(`profile:diets.allergens.${value}`);
    if (key === 'seasonMonths') return new Date(Date.UTC(2024, Number(value) - 1, 1)).toLocaleDateString(i18n.language, { month: 'short', timeZone: 'UTC' });
    return t(`options.${key}.${value}`);
  };
}
