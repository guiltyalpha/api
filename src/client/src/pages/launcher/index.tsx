import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@mui/material';

import { store } from '@store/store';
import { HelperService, LoggerService } from '@services';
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
      const groupedProjects = HelperService.groupProjects(allProjects, networks);
      const sortedProjects = HelperService.sortProjects(groupedProjects);

      if (componentMounted.current) {
        setLiveProjects(sortedProjects.liveProjects);
        setUpcomingProjects(sortedProjects.upcomingProjects);
        setPreviousProjects(sortedProjects.previousProjects);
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
