import React, { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ShortenerService } from '@base/shortener/services';
import { Loader } from '@shared/components';

function Shortener() {
  const { param } = useParams();
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [redirectUrl, setRedirectUrl] = useState<string>('');

  const getShortenerInfo = async () => {
    console.log('here:', param);

    try {
      const data = await ShortenerService.getShortenerData(param);
    } catch (error) {
      console.log('error: ', error);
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

      { isLoaded && redirectUrl !== '404' && redirectUrl !== ''  && <Navigate to={ redirectUrl } /> }

      {/* { isLoaded && redirectUrl === '404' && <Navigate to="/404" /> } */}
    </>
  )
}

export default Shortener;
