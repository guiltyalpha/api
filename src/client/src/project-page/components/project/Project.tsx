import React, {useEffect, useState} from "react";
import {useParams, Navigate} from "react-router-dom";
import {Box} from "@mui/material";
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
          <Box className="c-project-container" mt={27.5}>
            {false && <div className={`c-project-status c-font-14-20 c-font-bold c-status-${transformStatus(status)}`}>
              {status}
            </div>}
            <Box className="c-project-info" pb={28}>
              <Box mt={3}>
                <h3 className="c-font-48-51">{project?.projectName}</h3>
              </Box>
              <Box mt={2}>
                <p className="c-font-20-28">{project?.shortDescription}</p>
              </Box>
              <Box mt={5}>
                <SocialMedia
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
        <Box className="c-project-description c-project-container" mb={5}>
          {project?.projectDescription.map((data, index) => (
            <div key={index}>
              {data.type === 'title' && <Box mt={11}><h5 className="c-font-40-48 c-font-bold">{data.content}</h5></Box>}
              {data.type === 'image' && <Box mt={7.5}><img src={data.content} alt="content image"/></Box>}
              {data.type === 'text' && <Box mt={7.5}><p className="c-font-20-28">{data.content}</p></Box>}
              {data.type === 'paragraph' && <p className="c-font-20-28">{data.content}</p>}
            </div>
          ))}
          <Box mt={3}>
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
