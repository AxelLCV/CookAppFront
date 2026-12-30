import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import './Field.css';

type FieldLook = {
  label: string;
  /** The label is read aloud but not shown, e.g. for a search field. */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
};

type WrapperProps = FieldLook & { id: string; children: ReactNode };

function FieldWrapper({ id, label, hideLabel, hint, error, children }: WrapperProps) {
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : 'field-label'}>{label}</label>
      {children}
      {hint && !error && <span id={`${id}-note`} className="field-hint">{hint}</span>}
      {error && <span id={`${id}-note`} role="alert" className="field-error">{error}</span>}
    </div>
  );
}

const describe = (id: string, { hint, error }: Pick<FieldLook, 'hint' | 'error'>) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': hint || error ? `${id}-note` : undefined,
});

type TextFieldProps = FieldLook & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };

export function TextField({ label, hideLabel, hint, error, ...input }: TextFieldProps) {
  const ownId = useId();
  const id = input.id ?? ownId;
  return (
    <FieldWrapper {...{ id, label, hideLabel, hint, error }}>
      <input type="text" {...input} {...describe(id, { hint, error })} className="field-control" />
    </FieldWrapper>
  );
}

type TextAreaProps = FieldLook & TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> };

export function TextArea({ label, hideLabel, hint, error, ...textarea }: TextAreaProps) {
  const ownId = useId();
  const id = textarea.id ?? ownId;
  return (
    <FieldWrapper {...{ id, label, hideLabel, hint, error }}>
      <textarea rows={3} {...textarea} {...describe(id, { hint, error })} className="field-control field-area" />
    </FieldWrapper>
  );
}

type SelectFieldProps = FieldLook &
  SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string | number; label: string }[]; ref?: Ref<HTMLSelectElement> };

export function SelectField({ label, hideLabel, hint, error, options, ...select }: SelectFieldProps) {
  const ownId = useId();
  const id = select.id ?? ownId;
  return (
    <FieldWrapper {...{ id, label, hideLabel, hint, error }}>
      <select {...select} {...describe(id, { hint, error })} className="field-control">
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </FieldWrapper>
  );
}
