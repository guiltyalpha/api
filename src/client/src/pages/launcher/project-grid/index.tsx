import React from 'react';
import { Box, Grid } from '@mui/material';

import { GetProjects } from "@common/interfaces"
import { HelperService, DateService  } from '@services';
import { ProjectCard } from '@components';

import { ProjectStatusService } from '@pages/home/services';

type Props = {
  projects: GetProjects[]
  title: string
}

export const ProjectGrid = ({
  projects,
  title,
}: Props) => {
  return (
    <>
      <Box
        className='c-font-32-38 c-fw-500 c-font-color'
        component='h3'
        mb={ 3 }
      >{ title }</Box>

      <Grid
        container
        className="c-sm-container"
        columnSpacing={ { xs: 1, md: 1.5 } }
        alignItems="stretch"
      >
        { projects.map((item) => (
          <Grid
            item
            lg={ 3 }
            md={ 4 }
            sm={ 6 }
            xs={ 12 }
            mt={ 1.5 }
            key={ item.id }
          >
            <ProjectCard
              id={ item.id }
              linkTitle={ item.linkTitle }
              img={ item.previewImage }
              network={ item.network as any }
              raise={ item.hardcap ? `${HelperService.addNumberSeparator(item.hardcap)} ${ item.projectCurrency }` : ''}
              status={ ProjectStatusService.getProjectStatus({
                subscribeStartAt: item.subscribeStartAt,
                subscribeEndAt: item.subscribeEndAt,
                projectStartAt: item.projectStartAt,
                projectEndAt: item.projectEndAt,
              }) }
              saleDate={ DateService.formatDateWithYear(item.projectStartAt) }
              projectName={ item.projectName }
              isNFT={ item.isNFT }
            />
          </Grid>
        )) }
      </Grid>
    </>
  )
}
