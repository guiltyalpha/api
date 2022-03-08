import React from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Button as Btn } from '@mui/material';
import {ButtonType} from "@shared/models";

function Button(props: {className?: string; children: string, type: ButtonType, onClick?: () => void}) {
  const defaultTheme = createTheme();
  const theme = createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            fontFamily: 'DM Sans, sans-serif',
            borderRadius: 0,
            textTransform: 'none',
            padding: '14px 24px',
            fontSize: '16px',
            lineHeight: '20px',
            minWidth: '200px',
            [defaultTheme.breakpoints.down('sm')]: {
              minWidth: '100%',
              width: '100%',
            },
          },
          textPrimary: {
            background: '#ff6633',
            color: '#ffffff',
            ":hover": {
              background: '#ee501b',
            },
            ":active": {
              background: '#ee501b',
            }
          },
          textSecondary: {
            background: '#ffffff',
            color: '#222222',
            ":hover": {
              color: '#ffffff',
              background: '#222222',
            },
            ":active": {
              color: '#ffffff',
              background: '#222222',
            }
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <Btn variant="text" onClick={props.onClick} color={props.type} className={props.className}>{props.children}</Btn>
    </ThemeProvider>
  );
}

export default Button;
