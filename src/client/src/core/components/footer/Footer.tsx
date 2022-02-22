import React, {useState} from 'react';
import './Footer.scss';
import {Navigation, SocialMedia} from "@shared/components";
import {Link} from "react-router-dom";
import {api} from "@core/services";

function Footer() {
  const [email, setEmail] = useState('');

  const submit = () => {
    api.post('/email', {email: email});
  }

  const change = (event: any) => {
    setEmail(event.target.value)
  }

  return (
    <footer className="c-footer c-container c-flex-center c-flex-wrap">
      <div className="c-subscribe-form">
        <div className="c-subscribe-title">Subscribe to our newsletter</div>
        <div className="c-flex-center">
          <input className="c-input" type="text" placeholder="Email address" value={email} onChange={change}/>
          <button className="c-button" onClick={submit}>Subscribe</button>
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
