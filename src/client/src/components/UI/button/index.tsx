import React, { ReactElement } from 'react';
import { styled, createTheme, ThemeProvider  } from '@mui/material/styles';
import { Button as Btn } from '@mui/material';

import { ButtonType } from '@models';

import { Icon } from '../icon';

type Props = {
  id?: string,
  className?: string,
  children: ReactElement | string,
  loading?: boolean,
  size?: 'small' | 'medium' | 'large',
  variant?: 'text' | 'outlined' | 'contained',
  type: ButtonType,
  submit?: boolean,
  disabled?: boolean,
  href?: string,
  target?: '_blank' | '_parent' | '_self' | '_top',
  onClick?: (event: any) => void,
}

export const Button = styled(({ id,
  className,
  children,
  loading,
  size,
  variant,
  type,
  submit,
  disabled,
  href,
  target,
  onClick }: Props) => {
  const theme = createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          sizeMedium: {
            padding: '14px 24px !important',
            minWidth: 'auto !important',
            whiteSpace: 'nowrap'
          },
          sizeSmall: {
            padding: '10px 20px !important',
            minWidth: 'auto !important',
            whiteSpace: 'nowrap'
          },
          containedPrimary: {
            background: 'var(--button-primary-background-color)',
            color: 'var(--button-primary-text-color)',

            ':hover': {
              background: 'var(--button-primary-hover-background-color)',
            },

            ':active': {
              background: 'var(--button-primary-hover-background-color)',
            },

            '&:disabled': {
              background: 'var(--button-primary-disabled-background-color)',
              cursor: 'not-allowed',
            }
          },
          containedSecondary: {
            background: 'var(--button-secondary-background-color)',
            color: 'var(--button-secondary-text-color)',
            ':hover': {
              background: 'var(--button-secondary-hover-background-color)',
            },
            ':active': {
              background: 'var(--button-secondary-hover-background-color)',
            },
          },
          outlinedSecondary: {
            borderColor: 'var(--button-secondary-outlined-border-color)',
            background: 'var(--button-secondary-outlined-background-color)',
            color: 'var(--button-secondary-outlined-text-color)',
            ':hover': {
              background: 'var(--button-secondary-outlined-hover-background-color)',
              borderColor: 'var(--button-secondary-outlined-border-color)',
            },
            ':active': {
              background: 'var(--button-secondary-outlined-hover-background-color)',
              borderColor: 'var(--button-secondary-outlined-border-color)',
            },
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={ theme }>
      <Btn
        id={ id }
        href={ href }
        size={ size }
        color={ type }
        target= { target }
        variant={ variant }
        disabled={ disabled }
        className={ className }
        type={ submit ? 'submit' : 'button' }
        onClick={ onClick }
      >
        { loading ? <Icon name="loading" className="rotating"/> : children }
      </Btn>
    </ThemeProvider>
  );
})(({ theme }) => {
  return {
    fontFamily: 'var(--font-family-1)',
    borderRadius: '10px',
    textTransform: 'none',
    paddingLeft: '24px',
    paddingRight: '24px',
    fontSize: '16px',
    lineHeight: '20px',
    minWidth: '200px',
    boxShadow: 'none',
    [theme.breakpoints.down('sm')]: {
      minWidth: '100%',
      width: '100%',
    },
    ':hover': {
      boxShadow: 'none',
    },
  };
});

Button.defaultProps = {
  variant: 'contained',
  size: 'medium',
} as Partial<Props>;
