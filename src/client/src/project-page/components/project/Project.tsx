import React, {useEffect, useState} from "react";
import {useParams, Navigate} from "react-router-dom";
import {Box, useMediaQuery, useTheme} from "@mui/material";
import './Project.scss';
import {Button, Link, SocialMedia} from "@shared/components";
import {api} from "@core/services";
import {GetProject} from "@common/interfaces";
import {getProjectStatus, transformStatus} from "@home-page/services";

function Project() {
  let { id } = useParams();
  const [project, setProject] = useState<GetProject>();
  const [status, setStatus] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    getProject(id);
  }, []);

  const getProject = (id: string | undefined) => {
    api.get(`project/${id}`)
      .then((data: GetProject) => {
        setProject(data);
        setStatus(getProjectStatus({
          subscribeStartAt: data.subscribeStartAt,
          subscribeEndAt: data.subscribeEndAt,
          projectStartAt: data.projectStartAt,
          projectEndAt: data.projectEndAt
        }))
      })
      .catch((error) => {
        if (error?.data?.success === false) {
          setIsError(true);
        }
      });
  }

  return (
    <div>
      {isError && <Navigate to="/404" />}
      <div className="c-project" style={{backgroundImage: `url(${project?.backgroundImage})`}}>
        <div className="c-project-tint c-flex-column c-flex-items-center">
          <Box className="c-project-container" mt={isSmall ? 16.25 : 27.5}>
            {false && <div className={`c-project-status c-font-14-20 c-font-bold c-status-${transformStatus(status)}`}>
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
                  telegram={project?.media?.telegram || "hidden"}
                  discord={project?.media?.discord || "hidden"}
                  instagram={project?.media?.instagram || "hidden"}
                  twitter={project?.media?.twitter || "hidden"}
                  web={project?.media?.projectSite || "hidden"} />
              </Box>
              <Box mt={5}>
                <Link href="https://sad-noether-ac9fbb.netlify.app/" target="_blank" rel="noreferrer" underline="none">
                  <Button type="secondary">Buy Now</Button>
                </Link>
              </Box>
            </Box>
          </Box>
        </div>
      </div>
      <div className="c-flex-column c-flex-items-center">
        <Box className="c-project-description c-project-container" mb={isSmall ? 1.25 : 5}>
          {project?.projectDescription.map((data, index) => (
            <div key={index}>
              {data.type === 'title' && <Box mt={isSmall ? 7.5 : 11}><h5 className="c-font-40-48 c-sm-font-28-34 c-font-bold">{data.content}</h5></Box>}
              {data.type === 'image' && <Box mt={isSmall ? 5 : 7.5}><img src={data.content} alt="content image"/></Box>}
              {data.type === 'text' && <Box mt={isSmall ? 5 : 7.5}><p className="c-font-20-28 c-sm-font-16-22">{data.content}</p></Box>}
              {data.type === 'paragraph' && <p className="c-font-20-28 c-sm-font-16-22">{data.content}</p>}
            </div>
          ))}
          <Box mt={isSmall ? 2 : 3}>
            <SocialMedia
              color="black"
              align="left"
              telegram={project?.media?.telegram || "hidden"}
              discord={project?.media?.discord || "hidden"}
              instagram={project?.media?.instagram || "hidden"}
              twitter={project?.media?.twitter || "hidden"}
              web={project?.media?.projectSite || "hidden"} />
          </Box>
          <Box mt={3}>
            <Link href="https://sad-noether-ac9fbb.netlify.app/" target="_blank" rel="noreferrer" underline="none">
              <Button type="primary">Buy Now</Button>
            </Link>
          </Box>
        </Box>
      </div>
    </div>
  );
}

export default Project;
