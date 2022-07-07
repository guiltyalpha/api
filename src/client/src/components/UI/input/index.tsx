import * as React from 'react';
import InputUnstyled, { InputUnstyledProps } from '@mui/base/InputUnstyled';
import { Box } from '@mui/material';
import { styled } from '@mui/system';

import { Icon } from "@components";

const StyledInputElement = styled('input')(
  ({ theme }) => ({
    padding: '12px 16px',
    width: '100%',
    color: 'var(--input-text-color)',
    backgroundColor: 'transparent',
    border: '1px solid var(--input-border-color)',
    fontFamily: 'var(--font-family-1)',
    fontSize: '16px',
    lineHeight: '22px',
    borderRadius: '10px',
    outline: 'none',

    '::placeholder': {
      color: 'var(--input-placeholder-text-color)',
    },

    '&:hover': {
      border: '1px solid var(--input-focus-border-color)',
    },

    '&:focus': {
      border: '1px solid var(--input-focus-border-color)',
    },

    '&:focus-visible': {
      outline: '2px solid var(--input-focus-outline-border-color)',
      outlineOffset: '2px',
    },

    '&[aria-invalid]': {
      border: '1px solid var(--input-error-color)',
    },

    '&:focus-visible[aria-invalid]': {
      outline: '2px solid var(--input-error-color)',
      outlineOffset: '2px',
    },
  })
);

const CustomInput = React.forwardRef((
  props: Props,
  ref: React.ForwardedRef<HTMLDivElement>,
) => {
  return (
    <div>
      { props['aria-label'] && (
        <Box
          className="c-font-14-20 c-letter-spacing-3 c-font-color-2"
          component="p"
          mb={ .5 }
        >{ props['aria-label'] }</Box>
      ) }

      <div
        style={ {
          position: 'relative',
        } }
      >
        <InputUnstyled
          components={ { Input: StyledInputElement } }
          ref={ ref }
          { ...props }
        />

        { props.value && (
          <div
            style={ {
              position: 'absolute',
              top: '0',
              right: '8px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              color: 'var(--input-text-color)',
              cursor: 'pointer',
            } }
          >
            <Icon
              name="menu-close"
              size="24"
              onClick={ () => {
                props.onChange({ target: { value: '', name: props.name } } as any);
              }}
            />
          </div>
        ) }
      </div>

      { props.error && props.errortext && (
        <Box
          className="c-font-14-19 c-font-color-4"
          component="p"
          mt={ .5 }
        >{ props.errortext }</Box>
      ) }
    </div>
  );
});

interface Props extends InputUnstyledProps {
  label?: string
  errortext?: string
  name?: string
}

export const Input = ({
  className,
  label,
  name,
  placeholder,
  value,
  error,
  errortext,
  onChange,
}: Props) => {
  return (
    <CustomInput
      className={ className }
      name={ name }
      aria-label={ label }
      placeholder={ placeholder }
      value={ value }
      error={ error }
      errortext={ errortext }
      onChange={ onChange }
    />
  );
}
