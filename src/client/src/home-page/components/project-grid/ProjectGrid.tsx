import React from 'react';
import {Box, Grid} from "@mui/material";

import {GetProjects} from "@common/interfaces";
import {ProjectCard} from "@home-page/components";
import {ProjectStatusService} from "@home-page/services";
import {HelperService} from "@shared/services";


function ProjectGrid(props: {projects: Array<GetProjects>, title: string}) {
  const isSmall = HelperService.isSmallBP();

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    const d = new Date(date);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return `${monthNames[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  return (
    <Box id="upcoming-project" mt={isSmall ? 0 : 8} pt={10}>
      <h3 className="c-container c-sm-container c-font-40-48 c-sm-font-28-34">{props.title}</h3>
      <Grid container
        className="c-container c-sm-container"
        columnSpacing={{xs: 1, md: 3}}
        alignItems="stretch"
      >
        {props.projects.map((data) => (
          <Grid item xl={3} lg={4} sm={6} xs={12} key={data.id} mt={3}>
            <ProjectCard id={data.id}
              img={data.previewImage}
              raise={data.hardcap ? `${data.hardcap} ${data.projectCurrency}` : ''}
              status={ProjectStatusService.getProjectStatus({
                subscribeStartAt: data.subscribeStartAt,
                subscribeEndAt: data.subscribeEndAt,
                projectStartAt: data.projectStartAt,
                projectEndAt: data.projectEndAt
              })}
              saleDate={formatDate(data.projectStartAt)}
              projectDescription={data.shortDescription}
              projectName={data.projectName}/>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ProjectGrid;
