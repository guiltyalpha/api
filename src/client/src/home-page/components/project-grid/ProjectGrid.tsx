import React from 'react';
import { Box, Grid } from '@mui/material';
import { useLocation } from 'react-router-dom';

import { GetProjects } from '@common/interfaces';
import { ProjectCard } from '@home-page/components';
import { ProjectStatusService } from '@home-page/services';
import { HelperService, DateService } from '@shared/services';

function ProjectGrid(props: {projects: Array<GetProjects>, title: string}) {
  const isSmall = HelperService.isSmallBP()();
  const { hash } = useLocation();

  const scrollToView = () => {
    if (hash) {
      const element = document.querySelector(hash);

      element.scrollIntoView();
    }
  };

  return (
    <Box id="upcoming-project" mt={isSmall ? 0 : 8} pt={10} onLoad={scrollToView}>
      <h3 className="c-sm-container c-font-40-48 c-sm-font-28-34">{props.title}</h3>
      <Grid container
        className="c-sm-container"
        columnSpacing={{ xs: 1, md: 3 }}
        alignItems="stretch"
      >
        {props.projects.map((data) => (
          <Grid
            className="c-flex"
            item
            lg={4}
            sm={6}
            xs={12}
            key={data.id}
            mt={3}
          >
            <ProjectCard
              id={data.id}
              linkTitle={data.linkTitle}
              img={data.previewImage}
              raise={data.hardcap ? `${HelperService.addNumberSeparator(data.hardcap)} ${data.projectCurrency}` : ''}
              status={ProjectStatusService.getProjectStatus({
                subscribeStartAt: data.subscribeStartAt,
                subscribeEndAt: data.subscribeEndAt,
                projectStartAt: data.projectStartAt,
                projectEndAt: data.projectEndAt,
              })}
              saleDate={DateService.formatDateWithYear(data.projectStartAt)}
              projectDescription={data.shortDescription}
              projectName={data.projectName}/>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ProjectGrid;
