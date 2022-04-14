import React, { ReactElement } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Button as Btn } from '@mui/material';
import { ButtonType } from '@shared/models';
import { Icon } from '@shared/components';

import './Button.scss';

function Button(
  props: {
    id?: string,
    className?: string,
    children: ReactElement | string,
    loading?: boolean,
    size?: 'small' | 'medium' | 'large',
    variant?: 'text' | 'outlined' | 'contained',
    type: ButtonType,
    disabled?: boolean,
    onClick?: (event: any) => void,
  }) {
  const defaultTheme = createTheme();
  const theme = createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            fontFamily: 'DM Sans, sans-serif',
            borderRadius: 0,
            textTransform: 'none',
            paddingLeft: '24px',
            paddingRight: '24px',
            fontSize: '16px',
            lineHeight: '20px',
            minWidth: '200px',
            boxShadow: 'none',
            [defaultTheme.breakpoints.down('sm')]: {
              minWidth: '100%',
              width: '100%',
            },
            ':hover': {
              boxShadow: 'none',
            },
          },
          sizeMedium: {
            paddingTop: '14px',
            paddingBottom: '14px',
            minWidth: '200px',
          },
          sizeSmall: {
            paddingTop: '8px',
            paddingBottom: '8px',
            minWidth: '150px',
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
    <ThemeProvider theme={theme}>
      <Btn
        variant={props.variant || 'contained'}
        size={props.size || 'medium'}
        id={props.id}
        onClick={props.onClick}
        color={props.type}
        className={props.className}
        disabled={props.disabled}
      >
        {props.loading ? <Icon name="loading" className="c-button-loading" /> : props.children}
      </Btn>
    </ThemeProvider>
  );
}

export default Button;
