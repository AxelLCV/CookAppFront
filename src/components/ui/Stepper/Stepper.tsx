import { useTranslation } from 'react-i18next';
import './Stepper.css';

type StepperProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  on?: 'accent' | 'white';
};

export function Stepper({ label, value, onChange, min = 0, max = 50, on = 'white' }: StepperProps) {
  const { t } = useTranslation();
  return (
    <div role="group" aria-label={label} className={`stepper stepper-on-${on}`}>
      <button type="button" aria-label={t('oneFewer')} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <output>{value}</output>
      <button type="button" aria-label={t('oneMore')} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
