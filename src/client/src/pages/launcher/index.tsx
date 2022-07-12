import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@mui/material';

import { store } from '@store/store';
import { LoggerService } from '@services';
import { GetProjects } from '@common/interfaces';
import { Loader } from '@components';

import { HomeService } from '@pages/home/services';

import { ProjectGrid } from './project-grid';

export const Launcher = () => {
  const componentMounted = useRef(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [liveProjects, setLiveProjects] = useState<GetProjects[]>([]);
  const [previousProjects, setPreviousProjects] = useState<GetProjects[]>([]);
  const [upcomingProjects, setUpcomingProjects] = useState<GetProjects[]>([]);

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

        if(p.status === 'Sale' || p.status === 'Live') {
          lProjects.push(p as any);
        }

        if(p.status != 'Ended' && p.status != 'Sale') {
          uProjects.push(p as any);
        }

        if(p.status === 'Ended') {
          pProjects.push(p as any);
        }
      });

      lProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());
      uProjects.sort((a, b) => {
        if(a.projectStartAt && b.projectStartAt) {
          return new Date(a.projectStartAt).getTime() - new Date(b.projectStartAt).getTime()
        }

        return 1;
      });
      pProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());

      if(lProjects.length && componentMounted.current) {
        setLiveProjects(lProjects)
      }

      if(uProjects.length && componentMounted.current) {
        setUpcomingProjects(uProjects)
      }

      if(pProjects.length && componentMounted.current) {
        setPreviousProjects(pProjects)
      }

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
      mt={ { xs: 3, sm: 5 } }
      sx={ { flex: 1 } }
    >
      { liveProjects.length > 0 && (
        <Box mb={ { xs: 5, sm: 7.5 } }>
          <ProjectGrid
            title="Live"
            projects={ liveProjects }
          />
        </Box>
      ) }

      { upcomingProjects.length > 0 && (
        <Box mb={ { xs: 5, sm: 7.5 } }>
          <ProjectGrid
            title="Upcoming projects"
            projects={ upcomingProjects }
          />
        </Box>
      ) }

      { previousProjects.length > 0 && (
        <Box mb={ { xs: 5, sm: 7.5 } }>
          <ProjectGrid
            title="Previous projects"
            projects={ previousProjects }
          />
        </Box>
      ) }
    </Box>
  ) : (
    <Loader />
  );
}
