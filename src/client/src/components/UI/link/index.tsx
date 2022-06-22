import React, { CSSProperties, HTMLAttributeAnchorTarget, ReactElement } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Link as Lnk } from '@mui/material';

type Props = {
  className?: string
  style?: CSSProperties
  href?: string
  rel?: 'noreferrer'
  underline?: 'none' | 'hover' | 'always'
  target?: HTMLAttributeAnchorTarget
  children: string | ReactElement
  onClick?: () => void
}

export const Link = ({
  className,
  style,
  href,
  rel,
  underline,
  target,
  children,
  onClick,
}: Props) => {
  const theme = createTheme({
    components: {
      MuiLink: {
        styleOverrides: {
          root: {
            color: 'var(--text-link-color)',
            textDecorationColor: 'inherit',
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={ theme }>
      <Lnk
        onClick={ onClick }
        style={ style }
        href={ href }
        target={ target }
        rel={ rel }
        underline={ underline }
        className={ className }
      >
        { children }
      </Lnk>
    </ThemeProvider>
  );
};
