import React, { ReactElement } from 'react';
import { styled, createTheme, ThemeProvider  } from '@mui/material/styles';
import { Button as Btn } from '@mui/material';
import { ButtonType } from '@shared/models';
import { Icon } from '@shared/components';

import st from './button.module.css';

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
            padding: '8.5px 24px !important',
            minWidth: 'auto !important',
            whiteSpace: 'nowrap'
          },
          containedPrimary: {
            background: '#ff6633',
            color: '#ffffff',
            ':hover': {
              background: '#ee501b',
            },
            ':active': {
              background: '#ee501b',
            },
          },
          containedSecondary: {
            background: '#ffffff',
            color: '#222222',
            ':hover': {
              color: '#ffffff',
              background: '#222222',
            },
            ':active': {
              color: '#ffffff',
              background: '#222222',
            },
          },
          outlinedSecondary: {
            borderColor: '#222222',
            color: '#222222',
            ':hover': {
              boxShadow: '0 0 0 1px #222222',
              borderColor: '#222222',
              backgroundColor: 'transparent',
            },
            ':active': {
              boxShadow: '0 0 0 1px #222222',
              borderColor: '#222222',
              backgroundColor: 'transparent',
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
        { loading ? <Icon name="loading" className={ st.loading } /> : children }
      </Btn>
    </ThemeProvider>
  );
})(({ theme }) => {
  return {
    fontFamily: 'DM Sans, sans-serif',
    borderRadius: 0,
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
