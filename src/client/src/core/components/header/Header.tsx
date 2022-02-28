import React from 'react';
import './Header.scss';
import {Icon, Navigation, SocialMedia} from "@shared/components";
import {Link} from "react-router-dom";

function Header() {
  return (
    <div className="c-header-wrap">
      <header className="c-header c-flex-items-center">
        <Navigation theme="light"/>
        <Link to="/" className="c-logo c-text-center">
          <Icon name="logo-black" height="22" width="80" />
        </Link>
        <SocialMedia color="black"/>
      </header>
    </div>
  );
}

export default Header;
