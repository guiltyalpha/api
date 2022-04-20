import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Box, Grid } from '@mui/material';
import { isDesktop } from 'react-device-detect';

import './Project.scss';
import { GetProject } from '@common/interfaces';
import { Button, Link, Loader, SocialMedia } from '@shared/components';
import { ProjectStatusService } from '@home-page/services';
import { HelperService, WalletService } from '@shared/services';
import { StickyMenu, Markdown } from '@base/project-page/components';
import { ProjectService } from '@base/project-page/services';
import { LoggerService } from '@core/services';
import * as ethers from 'ethers';

function Project() {
  const { id } = useParams();

  const [projectData, setProjectData] = useState<{ project: GetProject, projectCurrencyAbi: any, contract: ethers.ethers.Contract }>(
    {
      project: null,
      contract: null,
      projectCurrencyAbi: null,
    },
  );
  const [markdownData, setMarkdownData] = useState<{ md: string, bucket: string }>();
  const [status, setStatus] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  const isSmall = HelperService.isSmallBP()();

  const parseMd = (text: string): string => {
    try {
      return JSON.parse(text);
    } catch (e) {
      LoggerService.warn('Error during parsing JSON', e);
    }
    return text;
  };

  function setupSmartContractData(abi: ethers.ethers.ContractInterface, contractAddress: string, chainId: number): ethers.ethers.Contract {
    if (WalletService.ethereum) {
      const node = new ethers.providers.Web3Provider(WalletService.ethereum, chainId);

      return new ethers.Contract(contractAddress, abi, node);
    }
    return null;
  }

  const getRequestedData = (id: string) => {
    const abiPromise = ProjectService.getAbi();
    const projectPromise = ProjectService.getProject(id);
    const projectCurrencyAbiPromise = ProjectService.getProjectCurrencyAbi();

    return Promise.all([abiPromise, projectCurrencyAbiPromise, projectPromise])
      .then(async ([abiData, projectCurrencyAbiData, projectData]: [any, any, GetProject]) => {
        setMarkdownData({
          md: parseMd(projectData.projectDescription),
          bucket: projectData.bucket,
        });
        setStatus(ProjectStatusService.getProjectStatus({
          subscribeStartAt: projectData.subscribeStartAt,
          subscribeEndAt: projectData.subscribeEndAt,
          projectStartAt: projectData.projectStartAt,
          projectEndAt: projectData.projectEndAt,
        }));
        const contract = setupSmartContractData(abiData, projectData.projectAddress, projectData.chainId);

        setProjectData({ project: projectData, projectCurrencyAbi: projectCurrencyAbiData, contract });
      })
      .catch((error) => {
        if (error?.data?.success === false) {
          setIsError(true);
        }
      });
  };

  useEffect(() => {
    id ? getRequestedData(id) : setIsError(true);
  }, []);

  return (
    <>
      {isError && <Navigate to="/404" />}
      {!projectData.project &&
        <Loader placeholderHeight="100vh" />
      }
      {projectData.project &&
        <>
          <div className="c-project" style={{ backgroundImage: `url(${projectData.project?.backgroundImage})` }}>
            <div className="c-project-tint c-flex-column">
              <Box
                className={ `c-project-container ${projectData.project?.showStickyMenu && isDesktop && 'c-project-sticky-menu-container'}` }
                mt={isSmall ? 16.25 : 27.5}
              >
                {status &&
                  <div className={`c-project-status c-font-14-20 c-font-bold c-status-${ProjectStatusService.transformStatus(status)}`}>
                    {status}
                  </div>
                }
                <Box className="c-project-info" pb={isSmall ? 15 : 28}>
                  <Box mt={isSmall ? 2 : 3}>
                    <h3 className="c-font-48-51 c-sm-font-36-42">{projectData.project?.projectName}</h3>
                  </Box>
                  <Box mt={2}>
                    <p className="c-font-20-28 c-sm-font-16-22">{projectData.project?.shortDescription}</p>
                  </Box>
                  <Box mt={5}>
                    <SocialMedia
                      size="24"
                      color="white"
                      align="left"
                      telegram={projectData.project?.media?.telegram}
                      discord={projectData.project?.media?.discord}
                      instagram={projectData.project?.media?.instagram}
                      twitter={projectData.project?.media?.twitter}
                      web={projectData.project?.media?.projectSite}
                      facebook={projectData.project?.media?.facebook}
                      reddit={projectData.project?.media?.reddit}
                      youtube={projectData.project?.media?.youtube}
                      medium={projectData.project?.media?.medium}
                    />
                  </Box>
                  <Box mt={5}>
                    {projectData.project?.participateButton && <Link href={projectData.project.participateButton} target="_blank" rel="noreferrer" underline="none">
                      <Button type="secondary">Buy Now</Button>
                    </Link>}
                  </Box>
                </Box>
              </Box>
            </div>
          </div>
          {projectData.project.showStickyMenu && isDesktop &&
            <Grid container mt={8.75}
              className="c-project-container c-sm-container"
              justifyContent="center"
            >
              {projectData.project.sales && projectData.project.sales.map((sale) => (
                <Grid item mt={2.5} mr={1.5} key={sale.id} className="c-flex-center">
                  <StickyMenu project={projectData.project} contract={projectData.contract} sale={sale} projectCurrencyAbi={projectData.projectCurrencyAbi} />
                </Grid>
              ))}
            </Grid>
          }
          <div className="c-wrap">
            <div className="c-flex-column">
              <Box
                className={ `c-project-description c-project-container ${projectData.project?.showStickyMenu && isDesktop && 'c-project-sticky-menu-container'}` }
                mb={isSmall ? 1.25 : 5}
              >
                {markdownData && <Markdown bucket={markdownData.bucket}>{markdownData.md}</Markdown> }
                <Box mt={isSmall ? 2 : 3}>
                  <SocialMedia
                    color="black"
                    align="left"
                    size="24"
                    telegram={projectData.project?.media?.telegram}
                    discord={projectData.project?.media?.discord}
                    instagram={projectData.project?.media?.instagram}
                    twitter={projectData.project?.media?.twitter}
                    web={projectData.project?.media?.projectSite}
                    facebook={projectData.project?.media?.facebook}
                    reddit={projectData.project?.media?.reddit}
                    youtube={projectData.project?.media?.youtube}
                    medium={projectData.project?.media?.medium}
                  />
                </Box>
                <Box mt={3}>
                  {projectData.project?.participateButton &&
                    <Link href={projectData.project.participateButton} target="_blank" rel="noreferrer" underline="none">
                      <Button type="primary">Buy Now</Button>
                    </Link>
                  }
                </Box>
              </Box>
            </div>
          </div>
        </>
      }
    </>
  );
}

export default Project;
