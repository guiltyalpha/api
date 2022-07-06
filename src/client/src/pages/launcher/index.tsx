import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@mui/material';

import { store } from '@store/store';
import { LoggerService } from '@services';
import { GetProjects } from '@common/interfaces';
import { Loader } from '@components';

import { HomeService } from '@pages/home/services';

export const Launcher = () => {
  const componentMounted = useRef(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [liveProjects, setLiveProjects] = useState<GetProjects[] | null>(null);
  const [previousProjects, setPreviousProjects] = useState<GetProjects[] | null>(null);
  const [upcomingProjects, setUpcomingProjects] = useState<GetProjects[] | null>(null);

  const getProjects = async () => {
    const networks = store.getState().wallet.networks;

    try {
      const allProjects = await HomeService.getProjects();

      const lProjects: GetProjects[] = [];
      const pProjects: GetProjects[] = [];
      const uProjects: GetProjects[] = [];


      allProjects.forEach((p) => {
        const network = networks.find(n => n.networkName === p.network);

        p.network = {
          icon: network?.icon,
          networkName: p.network,
        }

      //   if(p.status === 'Sale' || p.status === 'Live') {
      //     lProjects.push(p as any);
      //   }

      //   if(p.status != 'Ended' && p.status != 'Sale') {
      //     uProjects.push(p as any);
      //   }
      });

      console.log('allProjects: ', allProjects);

      // lProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());
      // uProjects.sort((a, b) => {
      //   if(a.projectStartAt && b.projectStartAt) {
      //     return new Date(a.projectStartAt).getTime() - new Date(b.projectStartAt).getTime()
      //   }

      //   return 1;
      // });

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
