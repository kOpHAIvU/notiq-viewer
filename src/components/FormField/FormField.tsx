import { Field, FieldError, FieldLabel } from '@vulh/dsys';
import type { ReactElement } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  /** The control. Give it the same `id`, plus `aria-invalid={Boolean(error)}`. */
  children: ReactElement;
}

/** Label + control + error message, wired together for screen readers. */
export function FormField({ id, label, error, required, children }: FormFieldProps) {
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </FieldLabel>
      {children}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
