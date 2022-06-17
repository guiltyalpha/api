import React, { useEffect, useState, useRef } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@store/store';

import { updatePageLoaded } from '@store/reducers';
import { ShortenerService } from '@base/shortener/services';

function Shortener() {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const { param } = useParams();
  const [redirectUrl, setRedirectUrl] = useState<string>('');
  const app = useSelector((state: RootState) => state.app);

  const getShortenerInfo = async () => {
    if (componentMounted.current) {
      dispatch(updatePageLoaded(false));
    }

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
        dispatch(updatePageLoaded(true));
      }
    }
  };

  useEffect(() => {
    getShortenerInfo();

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return app.isPageLoaded && redirectUrl === '404' && <Navigate to="/404" />;
}

export default Shortener;
