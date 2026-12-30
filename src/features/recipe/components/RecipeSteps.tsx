import { useTranslation } from 'react-i18next';
import { StepNumber } from '@/components/ui';
import type { CookingStep } from '../utils/recipe';
import './RecipeSteps.css';

export function RecipeSteps({ steps }: { steps: CookingStep[] }) {
  const { t } = useTranslation('recipes');
  return (
    <ol className="recipe-steps">
      {steps.map((step, index) => (
        <li key={index}>
          <StepNumber value={index + 1} />
          <div>
            {step.recipeName && step.recipeName !== steps[index - 1]?.recipeName && <b>{step.recipeName}<br /></b>}
            {step.text}
            {step.timerSeconds && <div className="muted">{t('timer', { count: Math.round(step.timerSeconds / 60) })}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
