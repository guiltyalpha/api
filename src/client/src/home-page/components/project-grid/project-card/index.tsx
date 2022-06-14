import React from 'react';
import { Link } from 'react-router-dom';

import { Box } from '@mui/material';

import { ProjectCardParams } from '@home-page/models';
import { Card } from '@shared/components';

import st from './project.module.css';

export const ProjectCard = ({
  linkTitle,
  img,
  status,
  projectName,
  saleDate,
  raise,
}: ProjectCardParams) => {
  return (
    <Link
      className={ st.card }
      to={`/project/${linkTitle}`}
    >
      <Card
        imgUrl={ img }
        imgAlt="project image"
        status={ status }
        title={ projectName }
      >
        <Box className={ st.details } mt={ 2.25 }>
          <div className={ st.detail }>
            <p className="c-font-12-16 c-letter-spacing-2 c-font-color-2 c-font-family-1">SALE DATE:</p>

            <p className="c-font-bold c-font-16-22 c-font-color c-font-family-1">{ saleDate || 'TBA' }</p>
          </div>

          <div className={ st.detail }>
            <p className="c-font-12-16 c-letter-spacing-2 c-font-color-2 c-font-family-1">RAISE:</p>

            <p className="c-font-bold c-font-16-22 c-font-color c-font-family-1">{ raise || 'TBA' }</p>
          </div>
        </Box>
      </Card>
    </Link>
  );
};
