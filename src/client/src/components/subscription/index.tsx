import React, { useState, useRef } from 'react';
import classnames from 'classnames';
import ReCAPTCHA from 'react-google-recaptcha';

import { api } from '@services';
import { Icon } from '@components';

import st from './subscription.module.css';

export const Subscription = () => {
  const [email, setEmail] = useState('');
  const [isLoaded, setIsLoaded] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const recaptchaRef = useRef<ReCAPTCHA>();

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
    setIsSuccess(false);
    setIsError(false);
    setEmail(event.target.value);
  };

  return (
    <div className={ st.wrapper }>
      <div className={ st['input-wrapper'] }>
        { process.env.REACT_APP_RECAPTCHA_INVISIBLE_PUBLIC && (
          <ReCAPTCHA
            ref={ recaptchaRef }
            size="invisible"
            sitekey={ process.env.REACT_APP_RECAPTCHA_INVISIBLE_PUBLIC }
          />
        )}

        <input
          className={ classnames({ 'c-input-error': isError }, 'c-input') }
          value={ email }
          placeholder="Email address"
          type="text"
          onChange={ change }
          onKeyPress={ (e) => e.key === 'Enter' && submit() }
        />

        <button
          className={ classnames({ [st.loading]: !isLoaded, [st.success]: isSuccess }, st.button) }
          onClick={ submit }
          disabled={ !isLoaded }
        >
          { isLoaded && !isSuccess && (
            <Icon
              name="link-arrow-left"
              size="20"
            />
          ) }

          { isLoaded && isSuccess && (
            <Icon
              name="check-mark"
              size="20"
            />
          ) }

          { !isLoaded && (
            <Icon
              className={ classnames('rotating') }
              name="loading"
              size="20"
            />
          ) }
        </button>
      </div>

      { isError && (
        <p className={ classnames(st.message, 'c-text-error c-font-14-20') }>
          The email address you&#39;ve entered is invalid.
        </p>
      ) }
    </div>
  )
};
