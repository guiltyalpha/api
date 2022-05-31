import React, { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ShortenerService } from '@base/shortener/services';
import { Loader } from '@shared/components';

function Shortener() {
  const { param } = useParams();

  const getShortenerInfo = async () => {
    try {
      const data = await ShortenerService.getShortenerData(param)
      console.log(data);
    } catch (error) {
      console.warn(error);
    }
  };

  useEffect(() => {
    getShortenerInfo();
  }, []);

  return (
    <>
      <Loader />
      {/*<Navigate to="/404" />*/}
    </>
  );
}

export default Shortener;
