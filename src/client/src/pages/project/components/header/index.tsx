import React from 'react';
import { Box } from '@mui/material';

import { IProjectData } from '../../models';

import { Button, Link, SocialMedia, Status } from '@components';

type Props = {
  projectData: IProjectData
  status: string
};

export const Header = ({
  projectData,
  status,
}: Props) => {
  return (
    <header className="c-font-color c-font-family-1">
      { status && <Status status={ status } />}

      <Box mt={ 1.75 }>
        <h1 className="c-font-48-56">{ projectData.project?.projectName }</h1>
      </Box>

      <Box mt={ 2 }>
        <p className="c-font-20-28 c-sm-font-16-22">{ projectData.project?.shortDescription }</p>
      </Box>

      <Box mt={ 1.87 }>
        <SocialMedia
          size="24"
          color="white"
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

      { projectData.project?.participateButton && (
        <Box mt={ 5 }>
          <Link
            href={ projectData.project.participateButton }
            target="_blank"
            rel="noreferrer"
            underline="none"
          >
            <Button type="secondary">Buy Now</Button>
          </Link>
        </Box>
      ) }
    </header>
  );
};
