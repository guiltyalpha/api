import React from 'react';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';

import { Icon } from '@components';

import { Wallet } from './components/wallet';

import st from './header.module.css';

export const Header = () => {
  return (
    <header className={ st.header }>
      <Link
        className={ st.logo }
        to="/"
      >
        <Icon
          name="logo"
          height="33"
          width="187"
        />
      </Link>


      <Box sx={ { ml: 'auto' } }>
        <Wallet />
      </Box>
    </header>
  );
}
