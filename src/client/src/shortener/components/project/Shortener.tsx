import React, { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ShortenerService } from '@base/shortener/services';
import { Loader } from '@shared/components';

function Shortener() {
  const { param } = useParams();

  useEffect(() => {
    ShortenerService.getShortenerData(param)
      .then((data: any) => {
        console.log(data);
      })
      .catch((data: any) => {
        console.warn(data);
      });
  }, []);

  return (
    <>
      <Loader />
      {/*<Navigate to="/404" />*/}
    </>
  );
}

export default Shortener;
