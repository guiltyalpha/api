import React, { useEffect, useMemo, useState, useRef } from 'react';
import classnames from 'classnames';
import { useParams, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { isDesktop } from 'react-device-detect';
import * as ethers from 'ethers';
import { useDispatch  } from 'react-redux';

import { updatePageLoaded } from '@store/reducers';
import { GetProject } from '@common/interfaces';
import { Button, Link, SocialMedia } from '@shared/components';
import { ProjectStatusService } from '@home-page/services';
import { HelperService, WalletService } from '@shared/services';
import { StickyMenu, Markdown } from '@base/project-page/components';
import { ProjectService } from '@base/project-page/services';
import { LoggerService } from '@core/services';

import st from './projects.module.css';
import { ProjectSale } from '@shared/models';

function Project() {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const { id } = useParams();

  const [projectData, setProjectData] = useState<{
    project: GetProject,
    projectCurrencyAbi: any,
    contract: ethers.ethers.Contract,
    allowance: number
  }>({
    project: null,
    contract: null,
    projectCurrencyAbi: null,
    allowance: null,
  });

  const [markdownData, setMarkdownData] = useState<{ md: string, bucket: string }>();
  const [sales, setSales] = useState<ProjectSale[]>(null);
  const [status, setStatus] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  const isSmall = HelperService.isSmallBP()();

  const parseMd = (text: string): string => {
    try {
      return JSON.parse(text);
    } catch (e) {
      LoggerService.error('Error during parsing JSON', e);
    }

    return text;
  };

  function setupSmartContractData(
    abi: ethers.ethers.ContractInterface,
    contractAddress: string,
    chainId: number,
  ): ethers.ethers.Contract {
    if (WalletService.ethereum) {
      const node = new ethers.providers.Web3Provider(WalletService.ethereum, chainId);

      return new ethers.Contract(contractAddress, abi, node);
    }

    return null;
  }

  const getAllowance = (project: GetProject) => {
    return project.sales.reduce((previous, current) => {
      const multiplier = project.isNFT ? current.pricePerToken : 1;

      return previous + (current.maxAllocation * multiplier);
    }, 0);
  };

  const getRequestedData = (id: string) => {
    ProjectService.getProject(id)
      .then((projectData: GetProject) => {
        let projectType: 'erc20' | 'erc721' = projectData.isNFT ? 'erc721' : 'erc20';

        //Support old sales (LOT.TRADE)
        projectType = projectData.projectName === 'LOT.TRADE' ? 'erc20' : projectType;

        const abiPromise = ProjectService.getAbi(projectType);
        const projectCurrencyAbiPromise = ProjectService.getProjectCurrencyAbi();
        const projectPromise = Promise.resolve(projectData);

        return Promise.all([abiPromise, projectCurrencyAbiPromise, projectPromise]);
      })
      .then(async ([abiData, projectCurrencyAbiData, projectData]: [any, any, GetProject]) => {
        if (componentMounted.current) {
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
        }

        const contract = setupSmartContractData(abiData, projectData.projectAddress, projectData.chainId);
        const allowance = getAllowance(projectData);

        if (componentMounted.current) {
          setSales(projectData.sales);
          setProjectData({ project: projectData, projectCurrencyAbi: projectCurrencyAbiData, contract, allowance });
          dispatch(updatePageLoaded(true));
        }
      })
      .catch((error) => {
        if (error?.data?.success === false && componentMounted.current) {
          setIsError(true);
          dispatch(updatePageLoaded(true));
        }
      });
  };

  const isProject = useMemo(() => {
    return projectData.project?.showStickyMenu && isDesktop && sales.length === 1;
  }, [
    projectData,
    isDesktop,
    sales
  ]);

  const isProjects = useMemo(() => {
    return projectData.project?.showStickyMenu && isDesktop && sales.length > 1;
  }, [
    projectData,
    isDesktop,
    sales
  ]);

  useEffect(() => {
    dispatch(updatePageLoaded(false));

    id ? getRequestedData(id) : () => {
      if (componentMounted.current) {
        setIsError(true);
        dispatch(updatePageLoaded(true));
      }
    }

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return (
    <>
      { isError && <Navigate to="/404" /> }

      { projectData.project && (
        <section className={ st.wrapper }>
          <div
            className={ st['hero-image'] }
            style={ { backgroundImage: `url(${projectData.project?.backgroundImage})` } }
          />

          <div className={ classnames(st.container, 'c-flex') }>
            <div className={ st['info-wrapper'] }>
              <section
                className={ st.project }
              >
                <div className={ classnames({ 'c-flex': isProject }, st['hero-container']) }>
                  <div className={ classnames(st.tint) }>
                    {status &&
                      <div className={ classnames(st.status, `c-font-14-20 c-font-bold c-status-${ProjectStatusService.transformStatus(status)}`) }>
                        {status}
                      </div>
                    }

                    <div
                      className={ st.info }
                    >
                      <Box mt={isSmall ? 2 : 3}>
                        <h3 className="c-font-48-51 c-sm-font-36-42">{ projectData.project?.projectName }</h3>
                      </Box>

                      <Box mt={2}>
                        <p className="c-font-20-28 c-sm-font-16-22">{ projectData.project?.shortDescription }</p>
                      </Box>

                      <Box mt={ 1.87 }>
                        <SocialMedia
                          size="24"
                          color="white"
                          align="left"
                          telegram={ projectData.project?.media?.telegram }
                          discord={ projectData.project?.media?.discord }
                          instagram={ projectData.project?.media?.instagram }
                          twitter={ projectData.project?.media?.twitter }
                          github={ projectData.project?.media?.github }
                          linkedin={ projectData.project?.media?.linkedin }
                          web={ projectData.project?.media?.projectSite }
                          facebook={ projectData.project?.media?.facebook }
                          reddit={ projectData.project?.media?.reddit }
                          youtube={ projectData.project?.media?.youtube }
                          medium={ projectData.project?.media?.medium }
                        />
                      </Box>

                      { projectData.project?.participateButton && (
                        <Box mt={5}>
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
                    </div>
                  </div>
                </div>
              </section>

              { isProjects && (
                <section className={ st.sales }>
                  { sales && sales.map((sale, si) => (
                    <StickyMenu
                      projectLinkTitle={ id }
                      project={ projectData.project }
                      contract={ projectData.contract }
                      sale={ sale }
                      projectCurrencyAbi={ projectData.projectCurrencyAbi }
                      allowance={ projectData.allowance }
                      key={ si }
                      isProjects
                    />
                  ))}
                </section>
              ) }

              <Box
                className={ classnames( st.description, { [st['content-container']]: !isProject } ) }
                mb={ isSmall ? 1.25 : 5 }
              >
                { markdownData && <Markdown bucket={ markdownData.bucket }>{ markdownData.md }</Markdown> }

                <Box mt={ isSmall ? 0 : 0.75 }>
                  <SocialMedia
                    color="black"
                    align="left"
                    size="24"
                    telegram={ projectData.project?.media?.telegram }
                    discord={ projectData.project?.media?.discord }
                    instagram={ projectData.project?.media?.instagram }
                    twitter={ projectData.project?.media?.twitter }
                    github={ projectData.project?.media?.github }
                    linkedin={ projectData.project?.media?.linkedin }
                    web={ projectData.project?.media?.projectSite }
                    facebook={ projectData.project?.media?.facebook }
                    reddit={ projectData.project?.media?.reddit }
                    youtube={ projectData.project?.media?.youtube }
                    medium={ projectData.project?.media?.medium }
                  />
                </Box>

                <Box mt={3}>
                  {projectData.project?.participateButton &&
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
              </Box>
            </div>

            { isProject && sales && (
              <section className={ st.sticky }>
                <div className={ st['sticky-content']}>
                  <StickyMenu
                    projectLinkTitle={ id }
                    project={ projectData.project }
                    contract={ projectData.contract }
                    sale={ sales[0] }
                    projectCurrencyAbi={ projectData.projectCurrencyAbi }
                    allowance={ projectData.allowance }
                    image={ false }
                    sticky
                  />
                </div>
              </section>
            ) }
          </div>
        </section>
      ) }
    </>
  );
}

export default Project;
