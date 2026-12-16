'use client';

import {
  forwardRef,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
} from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={twMerge(
            'w-full rounded-btn border bg-s2 px-4 py-3 text-white placeholder:text-muted/50',
            'transition-colors duration-150',
            'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-red',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-red/50 focus:ring-red',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red/80" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-muted">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows'> & {
    rows?: number;
    label?: string;
    error?: string;
    helperText?: string;
  }
>(({ className, label, error, helperText, id, rows = 4, ...props }, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={twMerge(
          'w-full resize-y rounded-btn border bg-s2 px-4 py-3 text-white placeholder:text-muted/50',
          'transition-colors duration-150',
          'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-red',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-red/50 focus:ring-red',
          className
        )}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red/80" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-muted">
          {helperText}
        </p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & {
    label?: string;
    error?: string;
    options: { value: string; label: string }[];
  }
>(({ className, label, error, options, id, ...props }, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        className={twMerge(
          'w-full appearance-none rounded-btn border bg-s2 px-4 py-3 text-white',
          'transition-colors duration-150',
          'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-red',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-red/50 focus:ring-red',
          className
        )}
        aria-invalid={error ? 'true' : 'false'}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red/80" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
