import React from 'react';
import './Button.scss';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Button as Btn } from '@mui/material';
import {ButtonType} from "@shared/models";

function Button(props: {className?: string; children: string, type: ButtonType}) {
  const theme = createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            textTransform: 'none',
            padding: '14px 24px',
            fontSize: '16px',
            lineHeight: '20px',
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
              background: '#e9e9e9',
            },
            ":active": {
              background: '#e9e9e9',
            }
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <Btn variant="text" color={props.type} className={props.className}>{props.children}</Btn>
    </ThemeProvider>
  );
}

export default Button;
