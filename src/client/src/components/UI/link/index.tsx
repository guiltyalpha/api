import React, { CSSProperties, HTMLAttributeAnchorTarget, ReactElement } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { useNavigate } from'react-router-dom';
import { Link as Lnk } from '@mui/material';

type Props = {
  className?: string
  style?: CSSProperties
  href?: string
  to?: string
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
  to,
  underline,
  target,
  children,
  onClick,
}: Props) => {
  const navigate = useNavigate();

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
      { to ? (
        <Lnk
          onClick={ () => {
            navigate(to, { replace: true })

            if(onClick) {
              onClick()
            }
          } }
          style={ { ...style, cursor: 'pointer' } }
          underline={ underline }
          className={ className }
        >
          { children }
        </Lnk>
      ) : (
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
      ) }
    </ThemeProvider>
  );
};
