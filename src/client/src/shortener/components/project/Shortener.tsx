import React, { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ShortenerService } from '@base/shortener/services';
import { Loader } from '@shared/components';

function Shortener() {
  const { param } = useParams();
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [redirectUrl, setRedirectUrl] = useState<string>('');

  const getShortenerInfo = async () => {
    console.log('before fn');

    try {
      const data = await ShortenerService.getShortenerData(param);

      console.group('Shortener - redirect data:');
      console.log('redirect data:', data);
      console.log('REACT_APP_ENDPOINT_HOST', process.env.REACT_APP_ENDPOINT_HOST);
      console.log('REACT_APP_SHORTENER_HOST', process.env.REACT_APP_SHORTENER_HOST);
      console.groupEnd();


      if(data && data.redirectUrl) {
        window.location.replace(`${ location.origin }/${ data.redirectUrl }`);
      } else {
        setRedirectUrl('404');
      }
    } catch (error) {
      console.log('redirect error:', error);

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
  )
}

export default Shortener;
