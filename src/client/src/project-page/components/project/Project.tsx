import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';

import './Project.scss';
import { GetProject } from '@common/interfaces';
import { Button, Link, SocialMedia } from '@shared/components';
import { api } from '@core/services';
import { ProjectStatusService } from '@home-page/services';
import { HelperService } from '@shared/services';
import { Markdown } from '@base/project-page/components';

function Project() {
  const { id } = useParams();
  const [project, setProject] = useState<GetProject>();
  const [markdownData, setMarkdownData] = useState<{ md: string, bucket: string }>();
  const [status, setStatus] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  const isSmall = HelperService.isSmallBP();

  const parseMd = (text: string): string => {
    try {
      return JSON.parse(text);
    } catch (e) {
      console.warn('Error during parsing JSON', e);
    }
    return text;
  };

  useEffect(() => {
    getProject(id);
  }, []);

  const getProject = (id: string | undefined) => {
    api.get(`project/${id}`)
      .then((data: GetProject) => {
        setMarkdownData({
          md: parseMd(data.projectDescription),
          bucket: data.bucket,
        });
        setProject(data);
        setStatus(ProjectStatusService.getProjectStatus({
          subscribeStartAt: data.subscribeStartAt,
          subscribeEndAt: data.subscribeEndAt,
          projectStartAt: data.projectStartAt,
          projectEndAt: data.projectEndAt,
        }));
      })
      .catch((error) => {
        if (error?.data?.success === false) {
          setIsError(true);
        }
      });
  };

  return (
    <>
      {isError && <Navigate to="/404" />}
      <div className="c-project c-flex-column c-flex-items-center" style={{ backgroundImage: `url(${project?.backgroundImage})` }}>
        <Box className="c-project-container" mt={isSmall ? 16.25 : 27.5}>
          {status && <div className={`c-project-status c-font-14-20 c-font-bold c-status-${ProjectStatusService.transformStatus(status)}`}>
            {status}
          </div>}
          <Box className="c-project-info" pb={isSmall ? 15 : 28}>
            <Box mt={isSmall ? 2 : 3}>
              <h3 className="c-font-48-51 c-sm-font-36-42">{project?.projectName}</h3>
            </Box>
            <Box mt={2}>
              <p className="c-font-20-28 c-sm-font-16-22">{project?.shortDescription}</p>
            </Box>
            <Box mt={5}>
              <SocialMedia
                size="24"
                color="white"
                align="left"
                telegram={project?.media?.telegram}
                discord={project?.media?.discord}
                instagram={project?.media?.instagram}
                twitter={project?.media?.twitter}
                web={project?.media?.projectSite}
                facebook={project?.media?.facebook}
                reddit={project?.media?.reddit}
                youtube={project?.media?.youtube}
                medium={project?.media?.medium}
              />
            </Box>
            <Box mt={5}>
              {project?.participateButton && <Link href={project.participateButton} target="_blank" rel="noreferrer" underline="none">
                <Button type="secondary">Buy Now</Button>
              </Link>}
            </Box>
          </Box>
        </Box>
      </div>
      <div className="c-flex-column c-flex-items-center">
        <Box className="c-project-description c-project-container" mb={isSmall ? 1.25 : 5}>
          {markdownData && <Markdown bucket={markdownData.bucket}>{markdownData.md}</Markdown> }
          <Box mt={isSmall ? 2 : 3}>
            <SocialMedia
              color="black"
              align="left"
              size="24"
              telegram={project?.media?.telegram}
              discord={project?.media?.discord}
              instagram={project?.media?.instagram}
              twitter={project?.media?.twitter}
              web={project?.media?.projectSite}
              facebook={project?.media?.facebook}
              reddit={project?.media?.reddit}
              youtube={project?.media?.youtube}
              medium={project?.media?.medium}
            />
          </Box>
          <Box mt={3}>
            {project?.participateButton && <Link href={project.participateButton} target="_blank" rel="noreferrer" underline="none">
              <Button type="primary">Buy Now</Button>
            </Link>}
          </Box>
        </Box>
      </div>
    </>
  );
}

export default Project;
