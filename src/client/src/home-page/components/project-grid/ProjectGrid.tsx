import React, { useEffect } from 'react';
import { Box, Grid } from '@mui/material';
import { useLocation } from 'react-router-dom';

import { GetProjects } from '@common/interfaces';
import { ProjectCard } from '@home-page/components';
import { ProjectStatusService } from '@home-page/services';
import { HelperService, DateService } from '@shared/services';

function ProjectGrid(props: {projects: Array<GetProjects>, title: string}) {
  const isSmall = HelperService.isSmallBP()();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.querySelector(hash);

      setTimeout(() => element?.scrollIntoView(), 0);
    }
  }, []);

  return (
    <Box id="upcoming-project" mt={isSmall ? 0 : 8} pt={10}>
      <h3 className="c-container c-sm-container c-font-40-48 c-sm-font-28-34">{props.title}</h3>
      <Grid container
        className="c-container c-sm-container"
        columnSpacing={{ xs: 1, md: 3 }}
        alignItems="stretch"
      >
        {props.projects.map((data) => (
          <Grid item xl={3} lg={4} sm={6} xs={12} key={data.id} mt={3}>
            <ProjectCard id={data.id}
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
