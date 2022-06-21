import React from 'react';
import { Box, Grid } from '@mui/material';
import { useLocation } from 'react-router-dom';

import { ProjectStatusService } from '@home-page/services';
import { HelperService, DateService } from '@shared/services';
import { GetProjects } from '@common/interfaces';

import { ProjectCard } from './project-card';

type Props = {
  projects: GetProjects[]
  title: string
}

export const ProjectGrid = ({
  projects,
  title
}: Props) => {
  const { hash } = useLocation();
  // console.log(projects);

  const scrollToView = () => {
    if (hash) {
      const element = document.querySelector(hash);

      element.scrollIntoView();
    }
  };

  return (
    <Box id="upcoming-project" mt={ 10 } onLoad={ scrollToView }>
      <Box
        className='c-font-32-38 c-fw-500 c-font-color c-font-family-1'
        component='h3'
        mb={ 3 }
      >{ title }</Box>

      <Grid container
        className="c-sm-container"
        columnSpacing={{ xs: 1, md: 1.5 }}
        alignItems="stretch"
      >
        { projects.map((data) => (
          <Grid
            className="c-flex"
            item
            lg={ 4 }
            sm={ 6 }
            xs={ 12 }
            mt={ 1.5 }
            key={ data.id }
          >
            <ProjectCard
              id={ data.id }
              linkTitle={ data.linkTitle }
              img={ data.previewImage }
              raise={ data.hardcap ? `${HelperService.addNumberSeparator(data.hardcap)} ${ data.projectCurrency }` : ''}
              status={ ProjectStatusService.getProjectStatus({
                subscribeStartAt: data.subscribeStartAt,
                subscribeEndAt: data.subscribeEndAt,
                projectStartAt: data.projectStartAt,
                projectEndAt: data.projectEndAt,
              }) }
              saleDate={ DateService.formatDateWithYear(data.projectStartAt) }
              projectName={ data.projectName }/>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ProjectGrid;
