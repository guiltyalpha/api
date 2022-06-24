import React from 'react';
import { Box } from '@mui/material';

import { IProjectData, IMarkdown } from '../../models';

import { Button, Link, SocialMedia } from '@components';

import { Markdown } from '../markdown';

type Props = {
  projectData: IProjectData
  markdownData: IMarkdown
};

export const Footer = ({
  projectData,
  markdownData,
}: Props) => {
  return (
    <footer className="c-font-color c-font-family-1">
      { markdownData && (
        <Markdown bucket={ markdownData.bucket }>{ markdownData.md }</Markdown>
      ) }

      <Box mt={ 0.75 }>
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

      <Box mt={ 3 }>
        { projectData.project?.participateButton &&
          <Link
            href={ projectData.project.participateButton }
            target="_blank"
            rel="noreferrer"
            underline="none"
          >
            <Button type="primary">Buy Now</Button>
          </Link>
        }
      </Box>
    </footer>
  );
};
