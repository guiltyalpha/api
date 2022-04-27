import React from 'react';
import { Box } from '@mui/material';

import './Card.scss';
import { ProjectStatusService } from '@home-page/services';
import { CardParams } from '@shared/models';

function Card({ imgUrl, imgAlt, status, title, subTitle, info, children }: CardParams) {
  const transformedStatus = ProjectStatusService.transformStatus(status);
  const statusClasses = `c-status-${transformedStatus} c-font-12-18 c-letter-spacing-2`;

  return (
      <div className="c-card">
        <div className="c-card-img c-flex-center c-flex-items-center">
          <img src={imgUrl} alt={imgAlt} />
        </div>
        <div className="c-card-info">
          <p className={statusClasses}>{status} &nbsp;</p>
          <Box mt={1}>
            <p className="c-font-bold c-font-20-28">{title}</p>
          </Box>
          <Box mt={1} className="c-project-card-description">
            <p className="c-font-16-22 c-clamp-four-lines">{subTitle}</p>
          </Box>
          <Box mt={2.5} pt={2.5} className="c-card-details c-flex">
            {children}
          </Box>
          {info &&
            <Box mt={2.5} pt={2.5} className="c-card-details c-flex">
              {info}
            </Box>
          }
        </div>
      </div>
  );
}

export default Card;
