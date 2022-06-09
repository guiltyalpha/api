import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';

import { Button, Icon, Navigation, SocialMedia } from '@shared/components';
import { SOCIAL_MEDIA_LINKS } from '@shared/components/social-media/text';
import { api } from '@core/services';

import './Footer.scss';
import st from './footer.module.css';

function Footer() {
  const [email, setEmail] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isloaded, setIsLoaded] = useState(true);
  const recaptchaRef = useRef<ReCAPTCHA>();

  const errorClass = isError ? 'c-input-error' : '';
  const inputClasses = `c-input ${errorClass}`;

  const submit = async () => {
    try {
      setIsLoaded(false);
      const token = await recaptchaRef.current.executeAsync();
      recaptchaRef.current.reset();

      await api.post('/email', { email: email, reCaptchaToken: token });
      setIsSuccess(true);
    } catch (error) {
      setIsError(true);
    } finally {
      setIsLoaded(true);
    }
  };

  const change = (event: any) => {
    setIsError(false);
    setEmail(event.target.value);
  };

  return (
    <footer className="c-footer c-sm-container c-flex-center c-flex-wrap">
      <div className="c-wrap">
        <div className="c-subscribe-form">
          <ReCAPTCHA
            ref={ recaptchaRef }
            size="invisible"
            sitekey={ process.env.REACT_APP_RECAPTCHA }
          />

          <div className="c-subscribe-title c-font-28-36 c-sm-font-20-26">Subscribe to our newsletter</div>
          { !isSuccess &&
            <div>
              <div className="c-flex-center c-sm-flex-column">
                <input className={ inputClasses } type="text" placeholder="Email address" value={email} onChange={ change }/>

                <Button
                  type="primary"
                  className="c-button"
                  disabled={ !isloaded }
                  onClick={ submit }>
                    { !isloaded ? 'Loading...' : 'Subscribe' }
                  </Button>
              </div>
            </div>
          }

          { isSuccess &&
            <p className="c-text-green c-font-28-36 c-sm-font-20-26 c-text-center">Thanks! We’ll email soon.</p>
          }

          { isError &&
            <div className="c-error c-text-error c-font-14-20">
              <p>
                The email address you&#39;ve entered is invalid.
              </p>

              <p>
                Please check the spelling, include the &#34;@&#34; symbol, and remove any spaces.
              </p>
            </div>
          }
        </div>

        <div className="c-footer-nav c-flex-items-center">
          <Link to="/" className="c-logo">
            <Icon name="logo-white" height="22" width="80" />
          </Link>

          <Navigation theme="dark"/>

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
      </div>
    </footer>
  );
}

export default Footer;
