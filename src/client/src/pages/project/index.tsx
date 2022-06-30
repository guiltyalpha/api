import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { isDesktop } from 'react-device-detect';
import classnames from 'classnames';
import { Box, Grid } from '@mui/material';
import * as ethers from 'ethers';

import { GetProject } from '@common/interfaces';

import { ProjectStatusService } from '@pages/home/services';
import { LoggerService, WalletService  } from '@services';

import { Loader } from '@components';
import { ProjectSale } from '@models';

import { ProjectService } from './services';

import { StickyMenu } from './components/sticky-menu';
import { Header } from './components/header';
import { Footer } from './components/footer';

import st from './projects.module.css';
import { IProjectData, IMarkdown } from './models';

export const Project = () => {
  const componentMounted = useRef(true);

  const { id } = useParams();

  const [projectData, setProjectData] = useState<IProjectData>({
    project: null,
    contract: null,
    projectCurrencyAbi: null,
    allowance: null,
  });

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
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

  const setupSmartContractData = (
    abi: ethers.ethers.ContractInterface,
    contractAddress: string,
    chainId: number,
  ): ethers.ethers.Contract => {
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

  const getRequestedData = async (id: string) => {
    try {
      const projectData = await ProjectService.getProject(id);
      const abiData = await ProjectService.getAbi(projectData.isNFT ? 'erc721' : 'erc20');
      const projectCurrencyAbiData = await ProjectService.getProjectCurrencyAbi();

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
        setIsLoaded(true);
      }
    } catch (error: any) {
      if (error?.data?.success === false && componentMounted.current) {
        setIsError(true);
        setIsLoaded(true);
      }
    }
  };

  const isProject = useMemo(() => {
    return projectData.project?.showStickyMenu && sales.length === 1;
  }, [
    projectData,
    isDesktop,
    sales
  ]);

  const isProjects = useMemo(() => {
    if(!projectData || !sales) {
      return false;
    }

    return projectData.project?.showStickyMenu  && sales.length > 1 || sales.length === 0;
  }, [
    projectData,
    isDesktop,
    sales
  ]);

  useEffect(() => {
    id ? getRequestedData(id) : () => {
      setIsError(true);
      setIsLoaded(true);
    }

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return !isLoaded ? (
    <Loader />
  ) : (
    <>
      { isError && <Navigate to="/404" /> }

      { projectData.project && isProject && !isError && (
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

          { sales && isDesktop && (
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

      { projectData.project && isProjects && !isError && (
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

          { sales && isDesktop && (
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
    </>
  );
}
