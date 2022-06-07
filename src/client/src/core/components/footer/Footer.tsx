import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import { Button, Icon, SocialMedia } from '@shared/components';
import { SOCIAL_MEDIA_LINKS } from '@shared/components/social-media/text';
import { api } from '@core/services';

import st from './footer.module.css';

function Footer() {
  const [email, setEmail] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const submit = () => {
    api.post('/email', { email: email })
      .then(() => {
        setIsSuccess(true);
      })
      .catch(() => {
        setIsError(true);
      });
  };

  const change = (event: any) => {
    setIsError(false);
    setEmail(event.target.value);
  };

  return (
    <footer className={ st.footer }>
      {/* <div className="c-wrap">
        <div className="c-subscribe-form">
          <p className="c-subscribe-title c-font-28-36 c-sm-font-20-26">Subscribe to our newsletter</p>

          {!isSuccess &&
            <div className="c-flex-center c-sm-flex-column">
              <input
                className={ classNames({ 'c-input-error': isError }, 'c-input') }
                value={ email }
                placeholder="Email address"
                type="text"
                onChange={ change }
              />

              <Button
                className="c-button"
                type="primary"
                onClick={ submit }
              >Subscribe</Button>
            </div>
          }

          {isSuccess &&
            <p className="c-text-green c-font-28-36 c-sm-font-20-26 c-text-center">Thanks! We’ll email soon.</p>
          }

          { isError && (
            <>
              <p className="c-error c-text-error c-font-14-20">
                The email address you&#39;ve entered is invalid.
              </p>

              <p className="c-error c-text-error c-font-14-20">
                Please check the spelling, include the &#34;@&#34; symbol, and remove any spaces.
              </p>
            </>
          ) }
        </div>

        <div className="c-footer-nav c-flex-items-center">
          <Link to="/" className="c-logo">
            <Icon name="logo" height="24" width="140" />
          </Link>

          <SocialMedia
            color="white"
            size="24"
            twitter={SOCIAL_MEDIA_LINKS.twitter}
            telegram={SOCIAL_MEDIA_LINKS.telegram}
            discord={SOCIAL_MEDIA_LINKS.discord}
            medium={SOCIAL_MEDIA_LINKS.medium}
          />
        </div>

        <div className="c-meta c-text-center">
          <p>© 2022 CPAD.  All rights reserved.</p>

          <div className={ st.nav }>
            <Link to="/terms-and-condition" className={ st.link }>Terms of Service</Link>

            <p className={ st.divider }>|</p>

            <Link to="/privacy-policy" className={ st.link }>Privacy Policy</Link>
          </div>
        </div>
      </div> */}
    </footer>
  );
}

export default Footer;
