import React from 'react';
import './ProjectCard.scss';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';
import { ProjectCardParams } from '@home-page/models';
import { ProjectStatusService } from '@home-page/services';

function ProjectCard(props: ProjectCardParams) {
  const status = ProjectStatusService.transformStatus(props.status);
  const statusClasses = `c-status-${status} c-font-12-18 c-letter-spacing-2`;

  return (
    <Link to={`/project/${props.id}`} className="c-project-card">
      <div className="c-project-card-img c-flex-center c-flex-items-center">
        <img src={props.img} alt="project image"/>
      </div>
      <div className="c-project-card-info">
        <p className={statusClasses}>{props.status} &nbsp;</p>
        <Box mt={1}>
          <p className="c-font-bold c-font-20-28">{props.projectName}</p>
        </Box>
        <Box mt={1} className="c-project-card-description">
          <p className="c-font-16-22 c-clamp-four-lines">{props.projectDescription}</p>
        </Box>
        <div className="c-project-card-details c-flex">
          <div className="c-project-card-detail">
            <div className="c-font-12-18 c-letter-spacing-2">SALE DATE:</div>
            <div className="c-font-bold c-font-20-28">{props.saleDate || 'TBA'}</div>
          </div>
          <div className="c-project-card-detail">
            <div className="c-font-12-18 c-letter-spacing-2">RAISE:</div>
            <div className="c-font-bold c-font-20-28">{props.raise || 'TBA'}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default ProjectCard;
