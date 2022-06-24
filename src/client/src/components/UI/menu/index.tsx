import React from 'react';
import { Menu as Mn, MenuItem, PopoverProps } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const theme = createTheme({
  components: {
    MuiMenu: {
      styleOverrides: {
        root: {
          '& .MuiPaper-root': {
            marginTop: '1px',
            borderRadius: '10px',
            backgroundColor: 'var(--menu-background-color)',
            border: '1px solid var(--menu-border-color)',
          },
        },

        list: {
          padding: 0,
          li: {
            position: 'relative',

            '&:after': {
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              content: '""',
              borderBottom: '1px solid var(--menu-border-color)',
            },

            '&:last-child:after': {
              display: 'none',
            }
          }
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: 'var(--menu-text-color)',
          borderRadius: '8px',
          margin: '8px 8px',
          padding: '12px 16px',
          fontFamily: 'var(--font-family-1)',
          transition: 'background-color .3s',

          '&:hover': {
            backgroundColor: 'var(--menu-item-hover-background-color)',
          },

          '&.Mui-disabled': {
            margin: '0',
            padding: '20px 24px',
          },
        },
      },
    },
  },
});

type Props = {
  anchorEl: PopoverProps['anchorEl']
  items: any[]
  handleClose: () => void
}

export const Menu = ({
  anchorEl,
  items,
  handleClose,
}: Props) => {
  return (
    <ThemeProvider theme={ theme }>
      <Mn
        anchorEl={ anchorEl }
        open={ !!anchorEl }
        onClose={ handleClose }
        anchorOrigin={ { vertical: 'bottom', horizontal: 'right' } }
        transformOrigin={ { vertical: 'top', horizontal: 'right' } }
      >
        { items.map(item => (
          <MenuItem
            style={ item.style && item.style }
            disabled={ item.disabled ? item.disabled : false }
            key={ item.id }
          >
            { item.render() }
          </MenuItem>
        )) }
      </Mn>
    </ThemeProvider>
  );
};
