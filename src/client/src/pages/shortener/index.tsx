import React, { useEffect, useState, useRef } from 'react';
import { Navigate, useParams } from 'react-router-dom';

import { Loader } from '@components';

import { ShortenerService } from './services';

export const Shortener = () => {
  const componentMounted = useRef(true);

  const { param } = useParams();
  const [redirectUrl, setRedirectUrl] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const getShortenerInfo = async () => {
    try {
      const regex = new RegExp(/^https?:\/\//m);
      const data = await ShortenerService.getShortenerData(param);

      if(data && data.redirectUrl && regex.test(`${ data.redirectUrl }`)) {
        window.location.replace(`${ data.redirectUrl }`);
      } else {
        if (componentMounted.current) {
          setRedirectUrl('404');
        }
      }
    } catch (error) {
      if (componentMounted.current) {
        setRedirectUrl('404');
      }
    } finally {
      if (componentMounted.current) {
        setIsLoaded(true);
      }
    }
  };

  useEffect(() => {
    getShortenerInfo();

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return !isLoaded ? (
    <Loader />
  ) : ( redirectUrl === '404' && <Navigate to="/404" />)
};
