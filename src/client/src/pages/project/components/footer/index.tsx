import React from 'react';
import { Box } from '@mui/material';

import { IProjectData } from '../../models';

import { Button, SocialMedia } from '@components';
import { HelperService } from '@services';

import { Markdown } from '../markdown';

type Props = {
  projectData: IProjectData
};

export const Footer = ({
  projectData,
}: Props) => {
  return (
    <footer className="c-font-color">
      { projectData.project.projectDescription && (
        <Markdown bucket={ projectData.project.bucket }>{ HelperService.parseMd(projectData.project.projectDescription) }</Markdown>
      ) }

      <Box mt={ 3 }>
        <h2 className="c-font-32-38">{ projectData.project?.projectName }</h2>
      </Box>

      <Box mt={ 0.75 }>
        <SocialMedia
          size="20"
          align="left"
          web={ projectData.project?.media?.projectSite }
          instagram={ projectData.project?.media?.instagram }
          telegram={ projectData.project?.media?.telegram }
          discord={ projectData.project?.media?.discord }
          twitter={ projectData.project?.media?.twitter }
          facebook={ projectData.project?.media?.facebook }
          reddit={ projectData.project?.media?.reddit }
          github={ projectData.project?.media?.github }
          linkedin={ projectData.project?.media?.linkedin }
          youtube={ projectData.project?.media?.youtube }
          medium={ projectData.project?.media?.medium }
        />
      </Box>

      <Box mt={ 3 } mb={ 5 }>
        { projectData.project?.participateButton &&
          <Button
            style="primary"
            href={ projectData.project.participateButton }
            target="_blank"
          >
            Buy Now
          </Button>
        }
      </Box>
    </footer>
  );
};
