import React from 'react';
import { Link } from 'react-router-dom';
import classnames from 'classnames';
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
  network,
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
        network={ network }
        title={ projectName }
      >
        <Box
          mt={ 4.75 }
        >
          <div className="c-flex-between">
            <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">Sale Date:</p>

            <div className={ classnames(st.decor, 'c-font-family-1') }></div>

            <p className="c-font-14-19 c-fw-500 c-font-color-2 c-font-family-1">{ saleDate || 'TBA' }</p>
          </div>

          <Box
            className="c-flex-between"
            mt={ .25 }
          >
            <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">Raise:</p>

            <div className={ classnames(st.decor, 'c-font-family-1') }></div>

            <p className="c-font-14-19 c-fw-500 c-font-color-2 c-font-family-1">{ raise || 'TBA' }</p>
          </Box>
        </Box>
      </Card>
    </Link>
  );
};
