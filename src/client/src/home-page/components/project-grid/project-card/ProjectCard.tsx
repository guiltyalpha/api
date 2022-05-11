import React from 'react';
import './ProjectCard.scss';
import { Link } from 'react-router-dom';
import { ProjectCardParams } from '@home-page/models';
import { Card } from '@shared/components';

// TODO test

function ProjectCard(props: ProjectCardParams) {
  return (
    <Link to={`/project/${props.id}`} className="c-project-card">
      <Card
        imgUrl={props.img}
        imgAlt="project image"
        status={props.status}
        title={props.projectName}
        subTitle={props.projectDescription}
      >
        <>
          <div className="c-project-card-detail">
            <div className="c-font-12-18 c-letter-spacing-2">SALE DATE:</div>
            <div className="c-font-bold c-font-20-28">{props.saleDate || 'TBA'}</div>
          </div>
          <div className="c-project-card-detail">
            <div className="c-font-12-18 c-letter-spacing-2">RAISE:</div>
            <div className="c-font-bold c-font-20-28">{props.raise || 'TBA'}</div>
          </div>
        </>
      </Card>
    </Link>
  );
}

export default ProjectCard;
