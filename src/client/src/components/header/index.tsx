import React from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { isMobile } from 'react-device-detect';
import { useDispatch, useSelector } from 'react-redux';
import { Box } from '@mui/material';

import { RootState } from '@store/store';
import { updateIsMenuOpen } from '@store/reducers';

import { Button, Icon } from '@components';

import { Wallet } from './components/wallet';

import st from './header.module.css';

export const Header = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const app = useSelector((state: RootState) => state.app);

  return (
    <header className={ st.header }>
      <Link
        className={ st.logo }
        to="/"
        onClick={ () => {
          if(location.pathname === '/') {
            window.location.reload();
          }
        } }
      >
        <Icon
          name="logo"
          height="32"
          width="187"
        />
      </Link>

      { !location.pathname.includes('whitelisting') && (
        <Box className={ st.menu } sx={ { ml: 'auto' } }>
          <Icon
            name={ app.isMenuOpen ? 'menu-close' : 'menu-open' }
            height="24"
            width="24"
            onClick={ () => dispatch(updateIsMenuOpen(!app.isMenuOpen)) }
          />
        </Box>
      ) }


      { !isMobile && (
        <>
          <Box className={ st.wallet } sx={ { ml: 'auto' } }>
            <Button
              style="checked"
              size="small"
              target="_self"
              href="/loyalty"
            >
              <Box sx={ { display: 'flex', alignItems: 'center' } }>
                <Icon
                  name="menu-loyalty"
                  width="18"
                  height="18"
                />

                <Box
                  component="span"
                  sx={ { ml: 1 } }
                >
                  Alpha Loyalty
                </Box>
              </Box>
            </Button>
          </Box>

          <Box className={ st.wallet } sx={ { ml: 1.5 } }>
            <Wallet />
          </Box>
        </>
      ) }
    </header>
  );
}
