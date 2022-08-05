import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { isDesktop, isMobile } from 'react-device-detect';
import classnames from 'classnames';
import { Box } from '@mui/material';
import * as ethers from 'ethers';

import { store } from '@store/store';
import { GetProject } from '@common/interfaces';
import { LoggerService, WalletService, DateService, } from '@services';

import { Loader } from '@components';
import { WhitelistingService } from '@pages/whitelisting/services';
import { WalletTokenData } from '@models';

import { ProjectService } from './services';

import { StickyMenu } from './components/sticky-menu';
import { Header } from './components/header';
import { Footer } from './components/footer';

import st from './projects.module.css';
import { IProjectData, ProjectStatus } from './models';

const REVERTED_TRANSACTION_CODE = 0;

export const Project = () => {
  const componentMounted = useRef(true);

  const { id } = useParams();

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [approveLoading, setApproveLoading] = useState<boolean>(false);
  const [projectData, setProjectData] = useState<IProjectData>(null);
  const [isWhitelisted, setIsWhitelisted] = useState<boolean>(false);

  const [isError, setIsError] = useState<boolean>(false);

  const [tokenInfo, setTokenInfo] = useState<WalletTokenData>({
    status: 'idle',
    balance: 0,
    isTokenApproved: false,
    decimals: null,
  });

  const subscribeEndDateTimestamp = useMemo(() => {
    if(!projectData) return null;

    return +new Date(projectData.project.subscribeEndAt);
  }, [projectData]);

  const isProject = useMemo(() => {
    if(!projectData || !projectData.project.sales) {
      return false;
    }

    return projectData.project?.showStickyMenu && projectData.project.sales.length === 1;
  }, [
    projectData,
    isDesktop,
  ]);

  const isProjects = useMemo(() => {
    if(!projectData || !projectData.project.sales) {
      return false;
    }

    return projectData.project.sales.length > 1 || projectData.project.sales.length === 0 || !projectData.project?.showStickyMenu;
  }, [
    projectData,
    isDesktop,
  ]);

  const saleDate = useMemo(() => {
    if(!projectData || !projectData.project.projectStartAt || !projectData.project.projectEndAt) return null;

    const projectStartAtDate = new Date(projectData.project.projectStartAt);
    const projectEndAtDate = new Date(projectData.project.projectEndAt);

    const isTheSameDate = projectStartAtDate.getUTCDate() === projectEndAtDate.getUTCDate()
      && projectStartAtDate.getUTCMonth() === projectEndAtDate.getUTCMonth()
      && projectStartAtDate.getUTCFullYear() === projectEndAtDate.getUTCFullYear();

    const saleDate = {
      isTheSameDate,
      startSale: DateService.formatDateAndTime(projectStartAtDate),
      endSale: isTheSameDate ? DateService.formatTime(projectEndAtDate) : DateService.formatDateAndTime(projectEndAtDate),
      isSalePeriod: projectData.project.status === ProjectStatus.Sale
    };
    // console.log('saleDate:', saleDate);

    return saleDate;
  }, [projectData]);

  const whitelistedCandidate = useMemo(() => {
    if(!projectData || !saleDate) return false;

    const whitelistedCandidate = projectData.project.withWhitelist && saleDate.isSalePeriod && isWhitelisted;
    // console.log('whitelistedCandidate:', whitelistedCandidate);

    return whitelistedCandidate;
  }, [projectData, saleDate, isWhitelisted]);

  const ifWhitelistingPeriodEnd = useMemo(() => {
    if(!projectData || !subscribeEndDateTimestamp) return null;

    const ifWhitelistingPeriodEnd = projectData.project.subscribeEndAt && Date.now() <= subscribeEndDateTimestamp;
    // console.log('ifWhitelistingPeriodEnd:', ifWhitelistingPeriodEnd);

    return ifWhitelistingPeriodEnd;
  }, [projectData, subscribeEndDateTimestamp]);

  const whitelistingState = useMemo(() => {
    if(!projectData) return null;
    const whitelistingState = projectData.project.withWhitelist && ifWhitelistingPeriodEnd && !isWhitelisted;
    // console.log('whitelistingState:', whitelistingState);

    return whitelistingState;
  }, [projectData, ifWhitelistingPeriodEnd, isWhitelisted]);

  const getAllowance = (project: GetProject) => {
    return project.sales.reduce((previous, current) => {
      const multiplier = project.isNFT ? current.pricePerToken : 1;

      return previous + (current.maxAllocation * multiplier);
    }, 0);
  };

  const approveToken = async () => {
    try {
      setApproveLoading(true);
      setTokenInfo({
        ...tokenInfo,
        status: 'pending',
      })

      const transactionHash = await WalletService.approveToken(projectData.projectCurrencyAbi, projectData.project.projectCurrencyAddress, projectData.project.projectAddress, projectData.project.chainId, projectData.allowance);

      setTokenInfo({
        ...tokenInfo,
        status: 'fulfilled',
        isTokenApproved: !!transactionHash,
        decimals: null
      })

      if(transactionHash) {
        const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
        const state = await provider.waitForTransaction(transactionHash);

        if (state.status !== REVERTED_TRANSACTION_CODE) {
          // What was the point here?
          // состояние когда токен не заапрувлен
        }
      }
    } catch (error) {
      LoggerService.error('Failed during approveToken', error);
    } finally {
      setApproveLoading(false);
    }
  };

  const getRequestedData = async (id: string) => {
    try {
      const projectData = await ProjectService.getProject(id);
      const abiData = await ProjectService.getAbi(projectData.isNFT ? 'erc721' : 'erc20');
      const projectCurrencyAbiData = await ProjectService.getProjectCurrencyAbi();
      const allowance = getAllowance(projectData);

      if(WalletService.ethereum) {
        const networkProvider = WalletService.getNetworkProvider(projectData.chainId);
        // console.log("project networkProvider:", networkProvider);

        const contract = WalletService.getContract(projectData.projectAddress, abiData, networkProvider);
        // console.log("contract:", contract);

        const allowanceContract = await WalletService.allowanceContract(projectCurrencyAbiData, projectData.projectCurrencyAddress, projectData.chainId);
        // console.log("allowanceContract:", allowanceContract);

        // totalBought
        // сделать несколько запросов для получения информации по каждому сейлу
        // const totalBought = Promice.all(await contract.getTokenSaleParticipantInfo(sale.id.toString(), address));

        // allowance = allowance - totalBought;

        if (componentMounted.current) {
          setProjectData({ project: projectData, projectCurrencyAbi: projectCurrencyAbiData, contract, allowance, allowanceContract });
        }

        const { network } = store.getState().wallet;

        if(projectData.chainId === network.chainId) {
          if (componentMounted.current) {
            setTokenInfo({
              ...tokenInfo,
              status: 'pending',
            })
          }

          const { balance, decimals, isTokenApproved } = await WalletService.checkAllowance(allowanceContract, projectData.projectAddress, allowance);

          if (componentMounted.current) {
            setTokenInfo({
              status: 'fulfilled',
              balance,
              isTokenApproved,
              decimals,
            });
          }
        }

        if (projectData.withWhitelist) {
          const [address] = await WalletService.getNetworkData();
          const { isWalletWhitelisted } = await WhitelistingService.checkWhitelistCandidate(projectData.id, address);

          setIsWhitelisted(isWalletWhitelisted);
        }

        if (componentMounted.current) {
          setIsLoaded(true);
        }
      } else {
        if (componentMounted.current) {
          setProjectData({ project: projectData, projectCurrencyAbi: projectCurrencyAbiData, contract: null, allowance, allowanceContract: null });
          setIsLoaded(true);
        }
      }
    } catch (error: any) {
      if (error?.data?.success === false && componentMounted.current) {
        setIsError(true);
        setIsLoaded(true);
      }

      LoggerService.error('Failed during getRequestData', error);
    }
  };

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

      { isDesktop && (
        <>
          { isProject && !isError && (
            <Box
              className={ classnames(st.container, 'c-wrap') }
              mt={ 5 }
            >
              <section className={ st['info-wrapper'] }>
                <Header projectData={ projectData }/>

                <Box mt={ { xs: 2, sm: 5 } }>
                  <Footer projectData={ projectData }/>
                </Box>
              </section>

              { projectData.project.sales && (
                <section className={ st.sticky }>
                  <div className={ st['sticky-content']}>
                    <StickyMenu
                      projectLinkTitle={ id }
                      project={ projectData.project }
                      contract={ projectData.contract }
                      allowanceContract={ projectData.allowanceContract }
                      allowance={ projectData.allowance }
                      sale={ projectData.project.sales[0] }
                      image={ false }
                      sticky
                      isWhitelisted={ isWhitelisted }
                      saleDate={ saleDate }
                      whitelistedCandidate={ whitelistedCandidate }
                      whitelistingState={ whitelistingState }
                      ifWhitelistingPeriodEnd={ ifWhitelistingPeriodEnd }
                      tokenInfo={ tokenInfo }
                      approveLoading={ approveLoading }
                      approveToken={ approveToken }
                      setTokenInfo={ setTokenInfo }
                    />
                  </div>
                </section>
              ) }
            </Box>
          ) }

          { isProjects && !isError && (
            <Box
              className={ classnames(st.container) }
              sx={ { flexDirection: 'column' } }
              mt={ 5 }
            >
              <div className="c-wrap-2">
                <Header projectData={ projectData }/>
              </div>

              { projectData.project?.sales.length > 0 && projectData.project?.showStickyMenu && (
                <div className={ classnames( st.items, 'c-wrap-3') }>
                  { projectData.project.sales.map((sale) => (
                    <StickyMenu
                      projectLinkTitle={ id }
                      project={ projectData.project }
                      contract={ projectData.contract }
                      allowanceContract={ projectData.allowanceContract }
                      allowance={ projectData.allowance }
                      sale={ sale }
                      key={ sale.id }
                      isWhitelisted={ isWhitelisted }
                      saleDate={ saleDate }
                      whitelistedCandidate={ whitelistedCandidate }
                      whitelistingState={ whitelistingState }
                      ifWhitelistingPeriodEnd={ ifWhitelistingPeriodEnd }
                      tokenInfo={ tokenInfo }
                      approveLoading={ approveLoading }
                      approveToken={ approveToken }
                      setTokenInfo={ setTokenInfo }
                    />
                  )) }
                </div>
              ) }

              <Box
                className="c-wrap-2"
                mt={ { xs: 2, sm: 5 } }
              >
                <Footer projectData={ projectData } />
              </Box>
            </Box>
          ) }
        </>
      ) }

      { isMobile && (
        <Box
          className={ classnames(st.container) }
          sx={ { flexDirection: 'column' } }
          mt={ 5 }
        >
          <div className="c-wrap-2">
            <Header projectData={ projectData }/>
          </div>

          { projectData.project?.sales.length > 0 && projectData.project?.showStickyMenu && (
            <div className={ classnames( st.items, 'c-wrap-3') }>
              { projectData.project.sales.map((sale) => (
                <StickyMenu
                  projectLinkTitle={ id }
                  project={ projectData.project }
                  contract={ projectData.contract }
                  allowanceContract={ projectData.allowanceContract }
                  allowance={ projectData.allowance }
                  sale={ sale }
                  key={ sale.id }
                  image={ !isProject }
                  sticky={ isProject }
                  isWhitelisted={ isWhitelisted }
                  saleDate={ saleDate }
                  whitelistedCandidate={ whitelistedCandidate }
                  whitelistingState={ whitelistingState }
                  ifWhitelistingPeriodEnd={ ifWhitelistingPeriodEnd }
                  tokenInfo={ tokenInfo }
                  approveLoading={ approveLoading }
                  approveToken={ approveToken }
                  setTokenInfo={ setTokenInfo }
                />
              )) }
            </div>
          ) }

          <Box
            className="c-wrap-2"
            mt={ { xs: 2, sm: 5 } }
          >
            <Footer projectData={ projectData }/>
          </Box>
        </Box>
      ) }
    </>
  );
};
