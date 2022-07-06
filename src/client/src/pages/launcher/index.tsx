import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@mui/material';

import { store } from '@store/store';
import { LoggerService } from '@services';
import { Loader } from '@components';

import { HomeService } from '@pages/home/services';

export const Launcher = () => {
  const componentMounted = useRef(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const getProjects = async () => {
    const networks = store.getState().wallet.networks;

    try {
      const allProjects = await HomeService.getProjects();
      console.log('allProjects: ', allProjects);

      if (componentMounted.current) {
        setIsLoaded(true);
      }
    } catch (err: any) {
      LoggerService.error('Error during getting projects on launcher page', err);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    getProjects();

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return isLoaded ? (
    <Box
      className="c-wrap"
      component="section"
      mt={ 5 }
      mb={ 5 }
      sx={ { flex: 1 } }
    >
      <Box
        className="c-font-36-42 c-sm-font-40-48 c-md-font-48-56 c-font-color"
        component="h1"
        sx={ { fontWeight: 500 } }
      >
        Launcher
      </Box>
    </Box>
  ) : (
    <Loader />
  );
}
