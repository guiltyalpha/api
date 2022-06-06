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
  disabled?: boolean,
  href?: string,
  width?: string,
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
  disabled,
  href,
  width,
  target,
  onClick }: Props) => {
  const types: {[key: string]: {background: string, color: string, hoverBackground: string}} = {
    gray: {
      background: '#fafafa',
      color: '#101313',
      hoverBackground: '#e3e3e3',
    },
    black: {
      background: '#272a2a',
      color: '#fafafa',
      hoverBackground: '#3f4141',
    },
    green: {
      background: '#1b2a20',
      color: '#87F696',
      hoverBackground: '#28402d',
    },

    // Fallback
    primary: {
      background: '#fafafa',
      color: '#101313',
      hoverBackground: '#e3e3e3',
    },
    secondary: {
      background: '#fafafa',
      color: '#101313',
      hoverBackground: '#e3e3e3',
    },
  };

  const theme = createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          sizeMedium: {
            padding: '14px 24px',
            whiteSpace: 'nowrap',
          },
          sizeSmall: {
            padding: '8.5px 24px',
            whiteSpace: 'nowrap',
          },
          containedPrimary: {
            width: width ? `${width}px` : 'auto',
            background: types[type || 'gray'].background,
            color: types[type || 'gray'].color,
            ':hover': {
              background: types[type || 'gray'].hoverBackground,
            },
            ':active': {
              background: types[type || 'gray'].hoverBackground,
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
        color="primary"
        target={ target }
        variant={ variant }
        disabled={ disabled }
        className={ className }
        onClick={ onClick }
      >
        { loading ? <Icon name="loading" className={ st.loading } /> : children }
      </Btn>
    </ThemeProvider>
  );
})(({ theme }) => {
  return {
    fontFamily: 'DM Sans, sans-serif',
    borderRadius: '10px',
    textTransform: 'none',
    fontSize: '16px',
    lineHeight: '20px',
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
