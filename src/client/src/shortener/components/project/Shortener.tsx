import React, { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ShortenerService } from '@base/shortener/services';
import { Loader } from '@shared/components';

function Shortener() {
  const { param } = useParams();
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [redirectUrl, setRedirectUrl] = useState<string>('');

  const getShortenerInfo = async () => {
    try {
      const regex = new RegExp(/^https?:\/\//m);
      const data = await ShortenerService.getShortenerData(param);

      if(data && data.redirectUrl && regex.test(`${ data.redirectUrl }`)) {
        window.location.replace(`${ data.redirectUrl }`);
      } else {
        setRedirectUrl('404');
      }
    } catch (error) {
      setRedirectUrl('404');
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    getShortenerInfo();
  }, []);

  return (
    <>
      { !isLoaded && <Loader /> }

      { isLoaded && redirectUrl === '404' && <Navigate to="/404" /> }
    </>
  );
}

export default Shortener;
