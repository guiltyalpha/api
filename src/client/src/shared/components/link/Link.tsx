import React, {ReactElement} from 'react';
import './Link.scss';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import {Link as Lnk} from '@mui/material';

function Link(props: {className?: string; children: string | ReactElement, onClick?: () => void}) {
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
      <Lnk onClick={props.onClick} underline="hover" className={props.className}>{props.children}</Lnk>
    </ThemeProvider>
  );
}

export default Link;
