import React from 'react';
import './Header.scss';
import {Navigation, SocialMedia} from "@shared/components";
import {Link} from "react-router-dom";

function Header() {
  return (
    <header className="c-header c-flex-items-center">
      <Navigation theme="light"/>
      <Link to="/" className="c-logo c-text-center">CPAD</Link>
      <SocialMedia color="black"/>
    </header>
  );
}

export default Header;
