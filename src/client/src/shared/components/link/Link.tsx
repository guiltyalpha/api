import React, {HTMLAttributeAnchorTarget, ReactElement} from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import {Link as Lnk} from '@mui/material';

function Link(
  props: {
    className?: string,
    href?: string,
    rel?: 'noreferrer',
    underline?: 'none' | 'hover' | 'always',
    target?: HTMLAttributeAnchorTarget,
    children: string | ReactElement,
    onClick?: () => void
  }) {
  const theme = createTheme({
    components: {
      MuiLink: {
        styleOverrides: {
          root: {
            fontSize: '16px',
            lineHeight: '20px',
            color: '#FF764A',
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <Lnk onClick={props.onClick} href={props.href} target={props.target} rel={props.rel} underline={props.underline} className={props.className}>{props.children}</Lnk>
    </ThemeProvider>
  );
}

export default Link;
