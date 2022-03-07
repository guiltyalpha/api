import React, {useState} from 'react';
import './Footer.scss';
import {Button, Icon, Navigation, SocialMedia} from "@shared/components";
import {Link} from "react-router-dom";
import {api} from "@core/services";

function Footer() {
  const [email, setEmail] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const errorClass = isError ? 'c-input-error' : '';
  const inputClasses = `c-input ${errorClass}`;

  const submit = () => {
    api.post('/email', {email: email})
      .then(() => {
        setIsSuccess(true)
      })
      .catch(() => {
        setIsError(true);
      });
  }

  const change = (event: any) => {
    setIsError(false);
    setEmail(event.target.value)
  }

  return (
    <footer className="c-footer c-container c-flex-center c-flex-wrap">
      <div className="c-subscribe-form">
        <div className="c-subscribe-title">Subscribe to our newsletter</div>
        {!isSuccess &&
        <div>
          <div className="c-flex-center">
            <input className={inputClasses} type="text" placeholder="Email address" value={email} onChange={change}/>
            <Button type="primary" className="c-button" onClick={submit}>Subscribe</Button>
          </div>
        </div>
        }
        {isSuccess &&
        <p className="c-text-green c-font-28-36 c-text-center">Thanks! We’ll email soon.</p>
        }
        {isError &&
        <p className="c-error c-text-error c-font-14-20">
          <div>
            The email address you've entered is invalid.
          </div>
          <div>
            Please check the spelling, include the "@" symbol, and remove any spaces.
          </div>
        </p>}
      </div>
      <div className="c-footer-nav c-flex-items-center">
        <Link to="/" className="c-logo c-text-center">
          <Icon name="logo-white" height="22" width="80" />
        </Link>
        <Navigation theme="dark"/>
        <SocialMedia color="white" web="hidden" twitter="disabled" instagram="disabled" discord="disabled" telegram="disabled"/>
      </div>
      <div className="c-meta">© 2022 CPAD.  All rights reserved.</div>
    </footer>
  );
}

export default Footer;
