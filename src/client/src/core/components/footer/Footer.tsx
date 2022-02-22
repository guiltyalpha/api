import React from 'react';
import './Footer.scss';
import {Navigation, SocialMedia} from "@shared/components";
import {Link} from "react-router-dom";

function Footer() {
  return (
    <footer className="c-footer c-container c-flex-center c-flex-wrap">
      <div className="c-subscribe-form">
        <div className="c-subscribe-title">Subscribe to our newsletter</div>
        <div className="c-flex-center">
          <input className="c-input" type="text" placeholder="Email address"/>
          <button className="c-button">Subscribe</button>
        </div>
      </div>
      <div className="c-footer-nav c-flex-items-center">
        <Link to="/" className="c-logo c-text-center">CPAD</Link>
        <Navigation theme="dark"/>
        <SocialMedia color="white"/>
      </div>
      <div className="c-meta">© 2022 CPAD.  All rights reserved.</div>
    </footer>
  );
}

export default Footer;
