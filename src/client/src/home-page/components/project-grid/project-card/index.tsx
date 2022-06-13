import React from 'react';

import { Link } from 'react-router-dom';
import { ProjectCardParams } from '@home-page/models';
import { Card } from '@shared/components';

import st from './project.module.css';

export const ProjectCard = ({
  linkTitle,
  img,
  status,
  projectName,
  projectDescription,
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
        subTitle={ projectDescription }
      >
        <>
          <div className={ st.detail }>
            <p className="c-font-12-18 c-letter-spacing-2">SALE DATE:</p>

            <p className="c-font-bold c-font-20-28">{ saleDate || 'TBA' }</p>
          </div>

          <div>
            <p className="c-font-12-18 c-letter-spacing-2">RAISE:</p>

            <p className="c-font-bold c-font-20-28">{ raise || 'TBA' }</p>
          </div>
        </>
      </Card>
    </Link>
  );
};
