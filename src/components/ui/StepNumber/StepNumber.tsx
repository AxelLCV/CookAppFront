import './StepNumber.css';

export function StepNumber({ value }: { value: number }) {
  return <span className="step-number">{value}</span>;
}
