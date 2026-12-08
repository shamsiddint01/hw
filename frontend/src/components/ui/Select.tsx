import { forwardRef, useId } from 'react'
import type {
  SelectHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'

export interface SelectOption {
  label: string
  value: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: readonly SelectOption[]
  error?: string
  placeholder?: string
  wrapperClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      className,
      error,
      id,
      label,
      options,
      placeholder,
      wrapperClassName,
      ...props
    },
    ref,
  ) {
    const generatedId = useId()
    const selectId = id ?? generatedId
    const errorId = `${selectId}-error`

    return (
      <div className={cn('field', wrapperClassName)}>
        <label className="field__label" htmlFor={selectId}>
          {label}
        </label>
        <select
          ref={ref}
          id={selectId}
          className={cn('select-control', error && 'select-control--error', className)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="field__error" id={errorId}>
            {error}
          </p>
        )}
      </div>
    )
  },
)
