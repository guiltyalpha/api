import React from 'react';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';

import { ProjectCardParams } from '@models';
import { Card } from '../card';

import st from './project.module.css';

export const ProjectCard = ({
  linkTitle,
  img,
  status,
  projectName,
  saleDate,
  network,
  raise,
  isNFT,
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
        isNFT={ isNFT }
      >
        <Box
          mt={ 4.75 }
        >
          <div className="c-flex-between">
            <p className="c-font-14-19 c-fw-400 c-font-color-2">Sale Date:</p>

            <div className={ st.decor }></div>

            <p className="c-font-14-19 c-fw-500 c-font-color">{ saleDate || 'TBA' }</p>
          </div>

          <Box
            className="c-flex-between"
            mt={ .25 }
          >
            <p className="c-font-14-19 c-fw-400 c-font-color-2">Raise:</p>

            <div className={ st.decor }></div>

            <p className="c-font-14-19 c-fw-500 c-font-color">{ raise || 'TBA' }</p>
          </Box>
        </Box>
      </Card>
    </Link>
  );
};
