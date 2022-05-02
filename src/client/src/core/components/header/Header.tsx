import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';
import './Header.scss';
import { Icon, Navigation, SocialMedia } from '@shared/components';
import MobileMenu from '@core/components/header/mobile-menu/MobileMenu';
import Wallet from '@core/components/header/wallet/Wallet';
import { SOCIAL_MEDIA_LINKS } from '@shared/components/social-media/text';

function Header() {
  const [isMenuOpened, setIsMenuOpened] = useState<boolean>(false);

  const toggleMenu = () => {
    setIsMenuOpened(!isMenuOpened);
  };

  return (
    <header className="c-header c-flex-items-center" style={isMenuOpened && { backgroundColor: '#fff' } || undefined} >
      <Box className="c-header-actions" sx={{ display: { md: 'block', sm: 'none', xs: 'none' } }} >
        <Navigation theme="light"/>
      </Box>
      <Link to="/" className="c-logo c-text-center">
        <Icon name="logo-black" height="22" width="80" />
      </Link>
      <Box className="c-header-actions c-flex-items-center c-flex-end" sx={{ display: { md: 'flex', sm: 'none', xs: 'none' } }} >
        <SocialMedia
          color="black"
          size="24"
          twitter={SOCIAL_MEDIA_LINKS.twitter}
          telegram={SOCIAL_MEDIA_LINKS.telegram}
          discord={SOCIAL_MEDIA_LINKS.discord}
          medium={SOCIAL_MEDIA_LINKS.medium}
        />
        <Box mr={5}>
          <Wallet />
        </Box>
      </Box>
      <Box className="c-menu-icon" sx={{ display: { md: 'none', sm: 'block' } }}>
        {!isMenuOpened && <Icon name="menu-open" size="30" onClick={toggleMenu}/>}
        {isMenuOpened && <Icon name="menu-close" size="30" onClick={toggleMenu}/>}
      </Box>
      {isMenuOpened && <MobileMenu onClick={toggleMenu}/>}
    </header>
  );
}

export default Header;
