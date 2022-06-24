import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { isDesktop } from 'react-device-detect';
import { useDispatch  } from 'react-redux';
import classnames from 'classnames';
import { Box, Grid } from '@mui/material';
import * as ethers from 'ethers';

import { GetProject } from '@common/interfaces';
import { updatePageLoaded } from '@store/reducers';

import { ProjectStatusService } from '@pages/home/services';
import { LoggerService, WalletService  } from '@services';

import { ProjectSale } from '@models';

import { ProjectService } from './services';

import { StickyMenu } from './components/sticky-menu';
import { Header } from './components/header';
import { Footer } from './components/footer';

import st from './projects.module.css';
import { IProjectData, IMarkdown } from './models';

export const Project = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const { id } = useParams();

  const [projectData, setProjectData] = useState<IProjectData>({
    project: null,
    contract: null,
    projectCurrencyAbi: null,
    allowance: null,
  });

  const [markdownData, setMarkdownData] = useState<IMarkdown>();
  const [sales, setSales] = useState<ProjectSale[]>(null);
  const [status, setStatus] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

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
        const abiPromise = ProjectService.getAbi(projectData.isNFT ? 'erc721' : 'erc20');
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

      { projectData.project && isProject && (
        <Box
          className={ classnames(st.container, 'c-wrap') }
          mt={ 5 }
          mb={ 5 }
        >
          <section className={ st['info-wrapper'] }>
            <Header
              projectData={ projectData }
              status={ status }
            />

            <Footer
              projectData={ projectData }
              markdownData={ markdownData }
            />
          </section>

          { sales && (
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
        </Box>
      ) }

      { projectData.project && isProjects && (
        <Box
          className={ classnames(st.container) }
          sx={ { flexDirection: 'column' } }
          mt={ 5 }
          mb={ 5 }
        >
          <div className="c-wrap-2">
            <Header
              projectData={ projectData }
              status={ status }
            />
          </div>

          { sales && (
            <div className="c-wrap">
              <Grid
                container
                className="c-sm-container"
                columnSpacing={ { xs: 1, md: 1.5 } }
                alignItems="stretch"
              >

                { sales.map((sale, si) => (
                  <Grid
                    className={ st.item }
                    item
                    lg={ 3 }
                    md={ 4 }
                    sm={ 6 }
                    xs={ 12 }
                    mt={ 1.5 }
                    key={ sale.id }
                  >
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
                  </Grid>
                )) }
              </Grid>
            </div>
          ) }

          <div className="c-wrap-2">
            <Footer
              projectData={ projectData }
              markdownData={ markdownData }
            />
          </div>
        </Box>
      ) }

      {/* { projectData.project && isProject && (
        <Box
          className={ classnames(st.container, 'c-wrap') }
          mt={ 6.87 }
        >
          <section className={ st['info-wrapper'] }>
            <Header
              projectData={ projectData }
              status={ status }
            />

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

            <Footer
              projectData={ projectData }
              markdownData={ markdownData }
            />
          </section>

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
        </Box>
      ) } */}
    </>
  );
}
