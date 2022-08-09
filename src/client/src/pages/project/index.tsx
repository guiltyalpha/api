import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { isDesktop, isMobile } from 'react-device-detect';
import classnames from 'classnames';
import { Box } from '@mui/material';
import * as ethers from 'ethers';
import { DateTime } from 'luxon';

import { store } from '@store/store';
import { GetProject } from '@common/interfaces';
import { LoggerService, WalletService } from '@services';

import { Loader } from '@components';
import { WhitelistingService } from '@pages/whitelisting/services';
import { WalletTokenData } from '@models';

import { ProjectService } from './services';

import { StickyMenu } from './components/sticky-menu';
import { Header } from './components/header';
import { Footer } from './components/footer';

import st from './projects.module.css';
import { IProjectData } from './models';

export const Project = () => {
  const componentMounted = useRef(true);

  const { id } = useParams();

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [approveLoading, setApproveLoading] = useState<boolean>(false);
  const [switchNetworkLoading, setSwitchNetworkLoading] = useState<boolean>(false);
  const [projectData, setProjectData] = useState<IProjectData>(null);
  const [projectContract, setProjectContract] = useState<ethers.ethers.Contract | null>(null);
  const [allowanceContract, setAllowanceContract] = useState<ethers.ethers.Contract | null>(null);
  const [isUserApplied, setIsUserApplied] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);

  const [tokenInfo, setTokenInfo] = useState<WalletTokenData>({
    status: 'idle',
    balance: 0,
    isTokenApproved: false,
    decimals: null,
  });

  const subscribeStartAtTimestamp = useMemo(() => {
    if(!projectData) return null;
    if(!projectData.project.subscribeStartAt) return null;

    const subscribeStartAt = `${ projectData.project.subscribeStartAt }`;
    return DateTime.fromISO(subscribeStartAt).toUnixInteger();
  }, [projectData]);

  const subscribeEndAtTimestamp = useMemo(() => {
    if(!projectData) return null;
    if(!projectData.project.subscribeEndAt) return null;

    const subscribeEndAt = `${ projectData.project.subscribeEndAt }`;
    return DateTime.fromISO(subscribeEndAt).toUnixInteger();
  }, [projectData]);

  const projectStartAtTimestamp = useMemo(() => {
    if(!projectData) return null;
    if(!projectData.project.projectStartAt) return null;

    const projectStartAt = `${ projectData.project.projectStartAt }`;
    return DateTime.fromISO(projectStartAt).toUnixInteger();
  }, [projectData]);

  const projectEndAtTimestamp = useMemo(() => {
    if(!projectData) return null;
    if(!projectData.project.projectEndAt) return null;

    const projectEndAt = `${ projectData.project.projectEndAt }`;
    return DateTime.fromISO(projectEndAt).toUnixInteger();
  }, [projectData]);

  const nowTimestamp = useMemo(() => {
    const now = DateTime.now().toUnixInteger();

    return now;
  }, []);

  const isPreWhitelist = useMemo(() => {
    return (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp < subscribeStartAtTimestamp
    && nowTimestamp < subscribeEndAtTimestamp
    && projectStartAtTimestamp === null
    && projectEndAtTimestamp === null)
    || (
      subscribeStartAtTimestamp !== null
      && subscribeEndAtTimestamp !== null
      && nowTimestamp < subscribeStartAtTimestamp
      && nowTimestamp < subscribeEndAtTimestamp
      && projectStartAtTimestamp !== null
      && projectEndAtTimestamp !== null
      && nowTimestamp < projectStartAtTimestamp
      && nowTimestamp < projectEndAtTimestamp
    )
  }, [
    nowTimestamp,
    subscribeEndAtTimestamp,
    subscribeStartAtTimestamp,
    projectStartAtTimestamp,
    projectEndAtTimestamp,
  ]);

  const isWhitelist = useMemo(() => {
    return (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp > subscribeStartAtTimestamp
    && nowTimestamp < subscribeEndAtTimestamp
    && projectStartAtTimestamp === null
    && projectEndAtTimestamp === null)
    || (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp > subscribeStartAtTimestamp
    && nowTimestamp < subscribeEndAtTimestamp
    && projectStartAtTimestamp !== null
    && projectEndAtTimestamp !== null
    && nowTimestamp < projectStartAtTimestamp
    && nowTimestamp < projectEndAtTimestamp
    );
  }, [
    nowTimestamp,
    subscribeEndAtTimestamp,
    subscribeStartAtTimestamp,
    projectStartAtTimestamp,
    projectEndAtTimestamp,
  ]);

  const isPostWhitelist = useMemo(() => {
    return (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp > subscribeStartAtTimestamp
    && nowTimestamp > subscribeEndAtTimestamp
    && projectStartAtTimestamp === null
    && projectEndAtTimestamp === null)
      || (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp > subscribeStartAtTimestamp
    && nowTimestamp > subscribeEndAtTimestamp
    && projectStartAtTimestamp !== null
    && projectEndAtTimestamp !== null
    && nowTimestamp < projectStartAtTimestamp
    && nowTimestamp < projectEndAtTimestamp);
  }, [
    nowTimestamp,
    subscribeEndAtTimestamp,
    subscribeStartAtTimestamp,
    projectStartAtTimestamp,
    projectEndAtTimestamp,
  ]);

  const isSale = useMemo(() => {
    return (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp > subscribeStartAtTimestamp
    && nowTimestamp > subscribeEndAtTimestamp
    && projectStartAtTimestamp !== null
    && projectEndAtTimestamp !== null
    && nowTimestamp > projectStartAtTimestamp
    && nowTimestamp < projectEndAtTimestamp)
    || (subscribeStartAtTimestamp === null
      && subscribeEndAtTimestamp === null
      && projectStartAtTimestamp !== null
      && projectEndAtTimestamp !== null
      && nowTimestamp > projectStartAtTimestamp
      && nowTimestamp < projectEndAtTimestamp);
  }, [
    nowTimestamp,
    subscribeEndAtTimestamp,
    subscribeStartAtTimestamp,
    projectStartAtTimestamp,
    projectEndAtTimestamp,
  ]);

  const isSaleEnded = useMemo(() => {
    return (subscribeStartAtTimestamp !== null
    && subscribeEndAtTimestamp !== null
    && nowTimestamp > subscribeStartAtTimestamp
    && nowTimestamp > subscribeEndAtTimestamp
    && projectStartAtTimestamp !== null
    && projectEndAtTimestamp !== null
    && nowTimestamp > projectStartAtTimestamp
    && nowTimestamp > projectEndAtTimestamp)
    || (subscribeStartAtTimestamp === null
      && subscribeEndAtTimestamp === null
      && projectStartAtTimestamp !== null
      && projectEndAtTimestamp !== null
      && nowTimestamp > projectStartAtTimestamp
      && nowTimestamp > projectEndAtTimestamp);
  }, [
    nowTimestamp,
    subscribeEndAtTimestamp,
    subscribeStartAtTimestamp,
    projectStartAtTimestamp,
    projectEndAtTimestamp,
  ]);

  const isSubscribeAbsent = useMemo(() => {
    return subscribeStartAtTimestamp === null || subscribeEndAtTimestamp === null;
  }, [
    subscribeEndAtTimestamp,
    subscribeStartAtTimestamp,
  ]);

  const saleData = useMemo(() => {
    if(!projectData || !projectData.project.projectStartAt || !projectData.project.projectEndAt) return {
      isTheSameDate: null,
      startSale: null,
      endSale: null,
    };

    const projectStartAt = `${ projectData.project.projectStartAt }`;
    const projectEndAt = `${ projectData.project.projectEndAt }`;

    const daysDiff = Math.ceil(DateTime.fromISO(projectStartAt).toUTC().diff(DateTime.fromISO(projectEndAt).toUTC(), 'days').days);
    const startAtDate = DateTime.fromISO(projectStartAt).toUTC().toFormat('MMM dd, T');
    const endAtDate = daysDiff === 0 ? DateTime.fromISO(projectEndAt).toUTC().toFormat('T') : DateTime.fromISO(projectEndAt).toUTC().toFormat('MMM dd, T');

    // console.log("daysDiff:", daysDiff);
    // console.log("startAtDate:", startAtDate);
    // console.log("endAtDate:", endAtDate);

    return {
      isTheSameDate: daysDiff === 0,
      startSale: daysDiff === 0 ? startAtDate : `${ startAtDate } UTC`,
      endSale: `${ endAtDate } UTC`,
    };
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

  const getAllowance = (project: GetProject) => {
    return project.sales.reduce((previous, current) => {
      const multiplier = project.isNFT ? current.pricePerToken : 1;

      return previous + (current.maxAllocation * multiplier);
    }, 0);
  };

  const checkAllowance = async (allowanceContract: ethers.ethers.Contract, projectAddress: string, allowance: number, projectChainId: number) => {
    setTokenInfo({
      ...tokenInfo,
      status: 'pending',
    })

    const { balance, decimals, isTokenApproved } = await WalletService.checkAllowance(allowanceContract, projectAddress, allowance, projectChainId);

    setTokenInfo({
      status: 'fulfilled',
      balance,
      isTokenApproved,
      decimals,
    });
  }

  const approveToken = async () => {
    try {
      setApproveLoading(true);

      const transactionHash = await WalletService.approveToken(projectData.projectCurrencyAbi, projectData.project.projectCurrencyAddress, projectData.project.projectAddress, projectData.allowance);

      if(transactionHash) {
        const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
        const state = await provider.waitForTransaction(transactionHash);

        if (state.status === 1) {
          setTokenInfo({
            ...tokenInfo,
            isTokenApproved: !!transactionHash,
          })
        } else {
          setTokenInfo({
            ...tokenInfo,
            isTokenApproved: false,
          })
        }
      }
    } catch (error) {
      setTokenInfo({
        ...tokenInfo,
        isTokenApproved: false,
      })

      LoggerService.error('Failed during approveToken', error);
    } finally {
      setApproveLoading(false);
    }
  };

  const getRequestedData = async (id: string) => {
    try {
      const projectData = await ProjectService.getProject(id);
      // console.log("projectData:", projectData);

      const abiData = await ProjectService.getAbi(projectData.isNFT ? 'erc721' : 'erc20');
      // console.log("abiData:", abiData);

      const projectCurrencyAbiData = await ProjectService.getProjectCurrencyAbi();
      // console.log("projectCurrencyAbiData:", projectCurrencyAbiData);

      const allowance = getAllowance(projectData);
      // console.log("allowance:", allowance);

      if(WalletService.ethereum) {
        const { network } = store.getState().wallet;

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
          setProjectData({ project: projectData, projectCurrencyAbi: projectCurrencyAbiData, allowance });
          setProjectContract(contract);
          setAllowanceContract(allowanceContract);
        }

        if(projectData.chainId === network.chainId) {
          checkAllowance(allowanceContract, projectData.projectAddress, allowance, projectData.chainId)
        }

        if (projectData.withWhitelist) {
          const [address] = await WalletService.getNetworkData();
          const { isWalletWhitelisted } = await WhitelistingService.checkWhitelistCandidate(projectData.id, address);

          setIsUserApplied(isWalletWhitelisted);
        }

        if (componentMounted.current) {
          setIsLoaded(true);
        }
      } else {
        if (componentMounted.current) {
          setProjectData({ project: projectData, projectCurrencyAbi: projectCurrencyAbiData, allowance });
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
                      isUserApplied={ isUserApplied }
                      isPreWhitelist={ isPreWhitelist }
                      isWhitelist={ isWhitelist }
                      isPostWhitelist={ isPostWhitelist }
                      isSale={ isSale }
                      isSaleEnded={ isSaleEnded }
                      isSubscribeAbsent={ isSubscribeAbsent }
                      saleData={ saleData }
                      projectLinkTitle={ id }
                      project={ projectData.project }
                      projectContract={ projectContract }
                      allowanceContract={ allowanceContract }
                      allowance={ projectData.allowance }
                      sale={ projectData.project.sales[0] }
                      image={ false }
                      sticky={ true }
                      tokenInfo={ tokenInfo }
                      approveLoading={ approveLoading }
                      switchNetworkLoading={ switchNetworkLoading }
                      setSwitchNetworkLoading={ setSwitchNetworkLoading }
                      approveToken={ approveToken }
                      checkAllowance={ checkAllowance }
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
                      key={ sale.id }
                      isUserApplied={ isUserApplied }
                      isPreWhitelist={ isPreWhitelist }
                      isWhitelist={ isWhitelist }
                      isPostWhitelist={ isPostWhitelist }
                      isSale={ isSale }
                      isSaleEnded={ isSaleEnded }
                      isSubscribeAbsent={ isSubscribeAbsent }
                      saleData={ saleData }
                      projectLinkTitle={ id }
                      project={ projectData.project }
                      projectContract={ projectContract }
                      allowanceContract={ allowanceContract }
                      allowance={ projectData.allowance }
                      sale={ sale }
                      image={ true }
                      sticky={ false }
                      tokenInfo={ tokenInfo }
                      approveLoading={ approveLoading }
                      switchNetworkLoading={ switchNetworkLoading }
                      setSwitchNetworkLoading={ setSwitchNetworkLoading }
                      approveToken={ approveToken }
                      checkAllowance={ checkAllowance }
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
                  key={ sale.id }
                  isUserApplied={ isUserApplied }
                  isPreWhitelist={ isPreWhitelist }
                  isWhitelist={ isWhitelist }
                  isPostWhitelist={ isPostWhitelist }
                  isSale={ isSale }
                  isSaleEnded={ isSaleEnded }
                  isSubscribeAbsent={ isSubscribeAbsent }
                  saleData={ saleData }
                  projectLinkTitle={ id }
                  project={ projectData.project }
                  projectContract={ projectContract }
                  allowanceContract={ allowanceContract }
                  allowance={ projectData.allowance }
                  sale={ sale }
                  image={ !isProject }
                  sticky={ isProject }
                  tokenInfo={ tokenInfo }
                  approveLoading={ approveLoading }
                  switchNetworkLoading={ switchNetworkLoading }
                  setSwitchNetworkLoading={ setSwitchNetworkLoading }
                  approveToken={ approveToken }
                  checkAllowance={ checkAllowance }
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
