import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';

import './Project.scss';
import { GetProject } from '@common/interfaces';
import { Button, Link, SocialMedia } from '@shared/components';
import { ProjectStatusService } from '@home-page/services';
import { DateService, HelperService } from '@shared/services';
import { StickyMenu, Markdown } from '@base/project-page/components';
import { ProjectService } from '@base/project-page/services';
import { RootState } from '@store/store';
import { fetchPosts } from '@store/reducers/wallet';

function Project() {
  const { id } = useParams();

  const wallet = useSelector((state: RootState) => state.wallet);
  const dispatch = useDispatch();

  const [project, setProject] = useState<GetProject>();
  const [markdownData, setMarkdownData] = useState<{ md: string, bucket: string }>();
  const [status, setStatus] = useState<string>('');
  const [collected, setCollected] = useState<number>(0);
  const [isError, setIsError] = useState<boolean>(false);

  const isSmall = HelperService.isSmallBP();

  const parseMd = (text: string): string => {
    try {
      return JSON.parse(text);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Error during parsing JSON', e);
    }
    return text;
  };

  const getProject = (id: string) => {
    ProjectService.getProject(id)
      .then((data: GetProject) => {
        setMarkdownData({
          md: parseMd(data.projectDescription),
          bucket: data.bucket,
        });
        console.log(data);
        setProject(data);
        setStatus(ProjectStatusService.getProjectStatus({
          subscribeStartAt: data.subscribeStartAt,
          subscribeEndAt: data.subscribeEndAt,
          projectStartAt: data.projectStartAt,
          projectEndAt: data.projectEndAt,
        }));

        //TODO Need to add smart contract logic
        setCollected(1000);
      })
      .catch((error) => {
        if (error?.data?.success === false) {
          setIsError(true);
        }
      });
  };

  const getSaleDate = (projectStartAt: Date | string | null, projectEndAt: Date | string | null): string => {
    if (!projectStartAt || !projectEndAt) return '';

    const projectStartAtDate = new Date(projectStartAt);
    const projectEndAtDate = new Date(projectEndAt);
    const isTheSameDate = projectStartAtDate.getUTCDate() === projectEndAtDate.getUTCDate()
      && projectStartAtDate.getUTCMonth() === projectEndAtDate.getUTCMonth()
      && projectStartAtDate.getUTCFullYear() === projectEndAtDate.getUTCFullYear();

    return isTheSameDate ?
      `${DateService.formatDateAndTime(projectStartAtDate)} - ${DateService.formatTime(projectEndAtDate)}` :
      `${DateService.formatDateAndTime(projectStartAtDate)} - ${DateService.formatDateAndTime(projectEndAtDate)}`;
  };

  const addNumberSeparator = (data: number | string | null): string | null => {
    if (!data) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;

    return n.toLocaleString('en-US');
  };

  const getProgressStatus = () => {
    return project && project.hardcap ? Math.round((collected / project.hardcap) * 100) : 0;
  };

  const isSaleDateEnded = (): boolean => {
    return project?.projectEndAt ? new Date() > new Date(project.projectEndAt) : true;
  }

  const onBuy = () => {
    console.log('Buy clicked');
  };

  const onClick = () => {
    wallet.isConnected ? onBuy() : dispatch(fetchPosts());
  };

  useEffect(() => {
    id ? getProject(id) : setIsError(true);
  }, []);

  return (
    <>
      {isError && <Navigate to="/404" />}
      {project && project.showStickyMenu &&
        <StickyMenu
          saleDate={`${getSaleDate(project.projectStartAt, project.projectEndAt)} UTC`}
          minMaxAllocation={`${addNumberSeparator(project.minAllocation)} / ${addNumberSeparator(project.maxAllocation)}`}
          availableAllocation={''}
          tokenSymbol={project.tokenSymbol}
          tokenAvatar={project.tokenAvatar}
          hardcap={`${addNumberSeparator(project.hardcap)}`}
          collected={`${addNumberSeparator(collected)}`}
          currency={project.projectCurrency}
          progress={`${getProgressStatus()}%`}
          pricePerToken={project.pricePerToken}
          status={wallet.status}
          balance={wallet.balance}
          isNFT={project.isNFT}
          isWalletConnected={wallet.isConnected}
          isSaleDateEnded={isSaleDateEnded()}
          onClick={onClick}
        />
      }
      <div className="c-project" style={{ backgroundImage: `url(${project?.backgroundImage})` }}>
        <div className="c-project-tint c-flex-column">
          <Box
            className={ `c-project-container ${project?.showStickyMenu && 'c-project-sticky-menu-container'}` }
            mt={isSmall ? 16.25 : 27.5}
          >
            {status &&
              <div className={`c-project-status c-font-14-20 c-font-bold c-status-${ProjectStatusService.transformStatus(status)}`}>
                {status}
              </div>
            }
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
                  telegram={project?.media?.telegram || 'hidden'}
                  discord={project?.media?.discord || 'hidden'}
                  instagram={project?.media?.instagram || 'hidden'}
                  twitter={project?.media?.twitter || 'hidden'}
                  web={project?.media?.projectSite || 'hidden'} />
              </Box>
              <Box mt={5}>
                {project?.participateButton && <Link href={project.participateButton} target="_blank" rel="noreferrer" underline="none">
                  <Button type="secondary">Buy Now</Button>
                </Link>}
              </Box>
            </Box>
          </Box>
        </div>
      </div>
      <div className="c-flex-column">
        <Box
          className={ `c-project-description c-project-container ${project?.showStickyMenu && 'c-project-sticky-menu-container'}` }
          mb={isSmall ? 1.25 : 5}
        >
          {markdownData && <Markdown bucket={markdownData.bucket}>{markdownData.md}</Markdown> }
          <Box mt={isSmall ? 2 : 3}>
            <SocialMedia
              color="black"
              align="left"
              size="24"
              telegram={project?.media?.telegram || 'hidden'}
              discord={project?.media?.discord || 'hidden'}
              instagram={project?.media?.instagram || 'hidden'}
              twitter={project?.media?.twitter || 'hidden'}
              web={project?.media?.projectSite || 'hidden'} />
          </Box>
          <Box mt={3}>
            {project?.participateButton &&
              <Link href={project.participateButton} target="_blank" rel="noreferrer" underline="none">
                <Button type="primary">Buy Now</Button>
              </Link>
            }
          </Box>
        </Box>
      </div>
    </>
  );
}

export default Project;
