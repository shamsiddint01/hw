import { forwardRef, useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
} from 'react'
import { cn } from '../../lib/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  leadingIcon?: ReactNode
  trailingAction?: ReactNode
  wrapperClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      className,
      error,
      id,
      label,
      leadingIcon,
      trailingAction,
      wrapperClassName,
      ...props
    },
    ref,
  ) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const errorId = `${inputId}-error`

    return (
      <div className={cn('field', wrapperClassName)}>
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
        <div className={cn('input-control', error && 'input-control--error')}>
          {leadingIcon && (
            <span className="input-control__leading" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn('input-control__input', className)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            {...props}
          />
          {trailingAction && (
            <span className="input-control__trailing">{trailingAction}</span>
          )}
        </div>
        {error && (
          <p className="field__error" id={errorId}>
            {error}
          </p>
        )}
      </div>
    )
  },
)
