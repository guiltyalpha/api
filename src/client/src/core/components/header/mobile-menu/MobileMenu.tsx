import React from 'react';
import { Box, createTheme, Drawer, ListItem, ThemeProvider } from '@mui/material';
import { isDesktop } from 'react-device-detect';
import { NavLink } from 'react-router-dom';

import './MobileMenu.scss';
import { SocialMedia } from '@shared/components';
import { SOCIAL_MEDIA_LINKS } from '@shared/components/social-media/text';

function MobileMenu(props: {onClick?: () => void}) {
  const theme = createTheme({
    components: {
      MuiDrawer: {
        styleOverrides: {
          paperAnchorTop: {
            top: '70px',
            bottom: '0',
          },
        },
      },
      MuiListItem: {
        styleOverrides: {
          padding: {
            padding: '0',
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <nav className="c-mobile">
        <Box sx={{ display: { md: 'none', sm: 'block' } }} >
          <Drawer variant="permanent" anchor="top">
            <ListItem button divider={true}>
              <NavLink className="c-mobile-link c-font-24-31 c-text-no-decoration" to="/" onClick={props.onClick}>
                Home
              </NavLink>
            </ListItem>

            { isDesktop ? (
              <ListItem button divider={true}>
                <NavLink className="c-mobile-link c-font-24-31 c-text-no-decoration" to="/dashboard" onClick={props.onClick}>
                  Dashboard
                </NavLink>
              </ListItem>
            ) : (
              <div className="c-disabled-item c-font-24-31">
                <div className="c-coming-soon">Dashboard</div>
              </div>
            ) }

            <ListItem button divider={true}>
              <a className="c-mobile-link c-font-24-31 c-text-no-decoration" href="https://collectible.to/" target="_blank" rel="noreferrer" onClick={props.onClick}>Analytics</a>
            </ListItem>
            <ListItem className="c-social-wrap">
              <Box onClick={props.onClick}>
                <SocialMedia
                  color="black"
                  align="left"
                  size="24"
                  twitter={SOCIAL_MEDIA_LINKS.twitter}
                  telegram={SOCIAL_MEDIA_LINKS.telegram}
                  discord={SOCIAL_MEDIA_LINKS.discord}
                  medium={SOCIAL_MEDIA_LINKS.medium}
                />
              </Box>
            </ListItem>
          </Drawer>
        </Box>
      </nav>
    </ThemeProvider>
  );
}

export default MobileMenu;
