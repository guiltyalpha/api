import React, { useEffect, useState, useMemo, useRef } from 'react';
import { TransactionRequest } from '@ethersproject/abstract-provider/src.ts';
import { useDispatch, useSelector } from 'react-redux';
import { isDesktop, isMobile } from 'react-device-detect';
import { Box } from '@mui/material';
import classnames from 'classnames';
import * as ethers from 'ethers';
import { DateTime } from 'luxon';

import { approveToken, checkTokenAllowance, resetTokenInfo } from '@store/reducers/allowance';
import { fetchWalletData, updateWhitelistingCandidateState } from '@store/reducers/wallet';
import { AppDispatch, RootState } from '@store/store';

import { ProjectService } from '@pages/project/services';
import { WhitelistingService } from '@pages/whitelisting/services';

import { EVENTS } from '@services/EventEmitter';
import {
  LoggerService,
  DateService,
  HelperService,
  WalletService,
  eventEmitter,
} from '@services';

import { ButtonType, MenuParams, WalletData, WalletTokenData } from '@models';
import { ICheckButtonState } from '../../models';

import { Button, Image } from '@components';

import { Calculator } from '../calculator';

import { getProgressStatus, hex_to_ascii } from './helpers';

import st from './sticky-menu.module.css';

const SUBMIT_BUTTON_NAMES = {
  CONNECT_WALLET: 'Connect Wallet',
  BUY_NOW: 'Buy Now',
  APPLY_NOW: 'Apply Now',
  SUCCESS: 'Success',
  NOT_WHITELISTED: 'Wallet is not whitelisted',
  REJECTED: 'Rejected',
  FAILED: 'Failed',
};

const REVERTED_TRANSACTION_CODE = 0;

const EXCEEDING_ALLOCATION_ERROR_REASON = 'You\'re exceeding total remaining allocation';

export const StickyMenu = ({
  project,
  sale,
  contract,
  projectCurrencyAbi,
  allowance,
  image,
  sticky,
  projectLinkTitle,
}: MenuParams) => {
  const componentMounted = useRef(true);
  const dispatch = useDispatch<AppDispatch>();

  const wallet = useSelector((state: RootState) => state.wallet);
  const allowanceInfo = useSelector((state: RootState) => state.allowance);

  const [totalAllocation, setTotalAllocation] = useState<number>(0);
  const [availableAllocation, setAvailableAllocation] = useState<number>(0);
  const [tokenInputValue, setTokenInputValue] = useState<string>('');
  const [currencyInputValue, setCurrencyInputValue] = useState<string>('');
  const [tokenError, setTokenError] = useState<string>('');
  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [currencyError, setCurrencyError] = useState<string>('');

  const subscribeStarDateTimestamp = useMemo(() => (+new Date(project.subscribeStartAt)), [project.subscribeStartAt]);
  const subscribeEndDateTimestamp = useMemo(() => (+new Date(project.subscribeEndAt)), [project.subscribeEndAt]);
  const projectStartDateTimestamp = useMemo(() => (+new Date(project.projectStartAt)), [project.projectStartAt]);
  const projectEndDateTimestamp = useMemo(() => (+new Date(project.projectEndAt)), [project.projectEndAt]);

  const goal = useMemo(() => {
    return `${ HelperService.addNumberSeparator(sale.hardCap) } ${ project.isNFT ? 'NFT' : project.projectCurrency }`;
  }, [sale.hardCap, project.isNFT]);

  const balanceFontSizeClass = useMemo(() => {
    const balanceFontSizeClass = 'c-font-16-22';

    return goal.length < 13 ? 'c-font-32-42' : balanceFontSizeClass;
  }, [goal]);

  const whitelistingPeriod = useMemo(() => {
    const now = Date.now();

    return project.subscribeStartAt && project.subscribeEndAt
      && now >= subscribeStarDateTimestamp
      && now <= subscribeEndDateTimestamp;
  }, [project.subscribeStartAt, project.subscribeEndAt, subscribeStarDateTimestamp, subscribeEndDateTimestamp]);

  const salePeriod = useMemo(() => {
    const now = Date.now();

    return project.projectStartAt && project.projectEndAt
      && now >= projectStartDateTimestamp
      && now <= projectEndDateTimestamp;
  }, [project.projectStartAt, project.projectEndAt, projectStartDateTimestamp, projectEndDateTimestamp]);

  const whitelistingState = useMemo(() => {
    return project.withWhitelist && whitelistingPeriod && !wallet.isWhitelisted;
  }, [project.withWhitelist, whitelistingPeriod, wallet.isWhitelisted]);

  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [isSaleUnavailable, setIsSaleUnavailable] = useState<boolean>(false);
  const [exceedingAllocation, setExceedingAllocation] = useState<boolean>(false);
  const [submitButtonName, setSubmitButtonName] = useState<string>(whitelistingState ? SUBMIT_BUTTON_NAMES.APPLY_NOW : SUBMIT_BUTTON_NAMES.CONNECT_WALLET);

  const buttonStyle = useMemo(() => {
    const buttonStyle: {[key: string]: ButtonType} = {
      [SUBMIT_BUTTON_NAMES.SUCCESS]: 'checked',
      [SUBMIT_BUTTON_NAMES.REJECTED]: 'error',
      [SUBMIT_BUTTON_NAMES.FAILED]: 'error',
    };

    return buttonStyle[submitButtonName] || 'primary';
  }, [submitButtonName]);

  const loadingStatus = useMemo(() => {
    return wallet.status === 'pending' || allowanceInfo.status === 'pending' || loading;
  }, [wallet.status, allowanceInfo.status, loading]);

  const minMaxAllocation = useMemo(() => {
    return `${ HelperService.addNumberSeparator(sale.minAllocation) } / ${ HelperService.addNumberSeparator(sale.maxAllocation) }`;
  }, [sale.minAllocation, sale.maxAllocation]);

  const saleDate = useMemo(() => {
    if (!project.projectStartAt || !project.projectEndAt) return null;

    const projectStartAtDate = new Date(project.projectStartAt);
    const projectEndAtDate = new Date(project.projectEndAt);

    const isTheSameDate = projectStartAtDate.getUTCDate() === projectEndAtDate.getUTCDate()
      && projectStartAtDate.getUTCMonth() === projectEndAtDate.getUTCMonth()
      && projectStartAtDate.getUTCFullYear() === projectEndAtDate.getUTCFullYear();

    return {
      isTheSameDate,
      startSale: DateService.formatDateAndTime(projectStartAtDate),
      endSale: isTheSameDate ? DateService.formatTime(projectEndAtDate) : DateService.formatDateAndTime(projectEndAtDate),
    };
  }, [project.projectStartAt, project.projectEndAt]);

  const isDisabled = useMemo(() => {
    return loading
      || (( isSaleUnavailable || isStickyMenuInvalid || !availableAllocation ) && wallet.status === 'fulfilled'
      || wallet.isConnected && allowanceInfo.status === 'idle' && !allowanceInfo.isTokenApproved
      || (
        wallet.isConnected
        && allowanceInfo.isTokenApproved
        && salePeriod
        && (
          ( !tokenInputValue || tokenInputValue === '0' )
          || ( !currencyInputValue || currencyInputValue === '0' )
        )
      ))
      || wallet.isConnected && !whitelistingState && !salePeriod;
  }, [loading, isSaleUnavailable, isStickyMenuInvalid, availableAllocation, wallet, allowanceInfo, salePeriod, tokenInputValue, currencyInputValue, whitelistingState]);

  const checkWhitelistCandidate = async () => {
    if (project.withWhitelist) {
      try {
        const [address] = await WalletService.getNetworkData();

        const { isWalletWhitelisted } = await WhitelistingService.checkWhitelistCandidate(project.id, address);
        dispatch(updateWhitelistingCandidateState(isWalletWhitelisted));
      } catch (error) {
        LoggerService.error('Error during candidate check', error);
      }
    }
  };

  const refreshAccountAvailableAllocation = async () => {
    try {
      const [address] = await WalletService.getNetworkData();
      const data = await contract.getTokenSaleParticipantInfo(sale.id.toString(), address);

      const boughtAllocationNumber = ethers.utils.formatUnits(data.boughtAllocation, sale.precision);
      const boughtAllocation = WalletService.toNumber(boughtAllocationNumber);
      const bought = project.isNFT ? boughtAllocation : boughtAllocation * sale.pricePerToken;

      if (componentMounted.current) {
        setAvailableAllocation(+sale.maxAllocation - bought);
      }
    } catch (error) {
      LoggerService.error('Failed smart contract data request', error);

      setTimeout(() => {
        refreshAccountAvailableAllocation();
      }, 5000);
    }
  };

  const checkSaleUnavailability = (): boolean => {
    if (!project || !project.projectStartAt || !project.projectEndAt) return true;

    const now = Date.now();
    const isWhitelisted = wallet.isWhitelisted;

    let isUnavailable = false;
    let buttonStyle = SUBMIT_BUTTON_NAMES.BUY_NOW;

    if (project.withWhitelist && salePeriod && !isWhitelisted) {
      isUnavailable = true;
      buttonStyle = SUBMIT_BUTTON_NAMES.NOT_WHITELISTED;
    }

    if (now >= subscribeEndDateTimestamp && now < projectStartDateTimestamp) {
      isUnavailable = true;
    }

    setSubmitButtonName(buttonStyle);
    setIsSaleUnavailable(isUnavailable);

    return isUnavailable;
  };

  const checkApproveDates = useMemo(() => {
    const newDate = new Date();

    return newDate > new Date(project.projectStartAt) && newDate < new Date(project.projectEndAt);
  }, [project.projectStartAt, project.projectEndAt]);

  const checkButtonState = async ({ walletData, tokenData }: ICheckButtonState) => {
    if (!walletData.address) {
      return;
    }

    if (!checkSaleUnavailability() && tokenData && !tokenData.isTokenApproved && checkApproveDates) {
      setSubmitButtonName(`Approve ${ project.projectCurrency }`);
    } else if (whitelistingState) {
      setSubmitButtonName(SUBMIT_BUTTON_NAMES.APPLY_NOW);
    }

    await refreshAccountAvailableAllocation();
  };

  const checkNetwork = async () => {
    if (wallet.isConnected) {
      checkWhitelistCandidate();

      try {
        await WalletService.checkNetwork(project.chainId, wallet.network.chainId)
        const data = await dispatch(checkTokenAllowance({
          projectCurrencyAbi,
          projectAddress: project.projectAddress,
          projectChainId: project.chainId,
          projectCurrencyAddress: project.projectCurrencyAddress,
          amount: allowance,
        }));

        const tokenData = data.payload as WalletTokenData;
        await checkButtonState({ walletData: wallet, tokenData });
      } catch (error) {
        LoggerService.error('Error during check network', error);
      }
    }
  };

  const refreshTotalAllocation = async (smartContract: ethers.ethers.Contract, saleId: number, currencyDecimals: number, cb?: (ff: number) => void) => {
    try {
      const data = await smartContract.getTokenSaleInfo(saleId.toString());

      const fulfilledAllocationNumber = ethers.utils.formatUnits(data.fulfilledAllocation, currencyDecimals);
      const fulfilledAllocation = WalletService.toNumber(fulfilledAllocationNumber);
      const fulfilled = project.isNFT ? fulfilledAllocation : fulfilledAllocation * sale.pricePerToken;

      if (componentMounted.current) {
        setTotalAllocation(fulfilled);
        setProgress(getProgressStatus(project, fulfilled, sale.hardCap));
      }

      if (typeof cb === 'function') {
        cb(fulfilled);
      }
    } catch (error) {
      LoggerService.error('Failed smart contract dara request', error)
    }
  };

  const clearIntervalTimer = (timer: ReturnType<typeof setInterval>) => {
    if (timer) {
      clearInterval(timer);
    }
  };

  const resetTokenData = () => {
    if (componentMounted.current) {
      dispatch(resetTokenInfo);
      setSubmitButtonName(SUBMIT_BUTTON_NAMES.CONNECT_WALLET);
    }
  };

  const processConnectApproveBuyActions = async () => {
    if (!WalletService.ethereum) return;

    const walletDispatchData = await dispatch(fetchWalletData());
    const state = await WalletService.checkNetwork(project.chainId, wallet.network.chainId);

    if (state === 'rejected') return;

    if (!wallet.isConnected) {
      checkWhitelistCandidate();

      const tokenAllowanceDispatchData = await dispatch(checkTokenAllowance({
        projectCurrencyAbi,
        projectAddress: project.projectAddress,
        projectChainId: project.chainId,
        projectCurrencyAddress: project.projectCurrencyAddress,
        amount: allowance,
      }));

      const walletData = walletDispatchData.payload as WalletData;
      const tokenData = tokenAllowanceDispatchData.payload as WalletTokenData;

      eventEmitter.dispatch(EVENTS.CHECK_APPROVE_STATUS, { walletData, tokenData });
      return;
    }

    if (wallet.isConnected && !allowanceInfo.isTokenApproved) {
      if (componentMounted.current) {
        setLoading(true);
      }
      const data = await dispatch(approveToken({
        projectCurrencyAbi,
        projectAddress: project.projectAddress,
        projectChainId: project.chainId,
        projectCurrencyAddress: project.projectCurrencyAddress,
        amount: allowance,
      }));

      if(data.payload) {
        const transactionHash = data.payload as string;
        const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
        const state = await provider.waitForTransaction(transactionHash);

        if (state.status !== REVERTED_TRANSACTION_CODE) {
          eventEmitter.dispatch(EVENTS.APPROVE_TOKEN);
        }
      }

      if (componentMounted.current) {
        setLoading(false);
      }
    }

    if (wallet.isConnected && allowanceInfo.isTokenApproved) {
      await onTransactionSend();
    }
  };

  const processButtonClick = async () => {
    if (!WalletService.ethereum) {
      await dispatch(fetchWalletData());

      return;
    }

    if (whitelistingState) {
      window.open(`/whitelisting/${projectLinkTitle}`, '_blank', 'noopener,noreferrer');
      wallet.isConnected
        ? localStorage.setItem(HelperService.WALLET_CONNECTION_KEY, 'true')
        : localStorage.removeItem(HelperService.WALLET_CONNECTION_KEY);
      return;
    }

    await processConnectApproveBuyActions();
  };

  const whitelistedCandidate = useMemo(() => {
    return project.withWhitelist && salePeriod && wallet.isWhitelisted;
  }, [project.withWhitelist, salePeriod, wallet.isWhitelisted]);

  const continuePurchasing = async () => {
    if (componentMounted.current) {
      setLoading(true);
    }

    const value = tokenInputValue.replace(',', '');

    try {
      const signatureData = await ProjectService.postGetSignature(sale.id, { wallet: wallet.address, amount: parseFloat(value) || 0 });
      const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum);

      const feeData = await networkProvider.getFeeData();
      const nonce = await networkProvider.getTransactionCount(wallet.address, 'latest');
      const signer = networkProvider.getSigner(wallet.address);

      const tx: TransactionRequest = {
        data: signatureData.transactionData,
        from: wallet.address,
        to: project.projectAddress,
        value: project.projectCurrency ? 0 : ethers.utils.parseUnits(value, 18),
        gasPrice: feeData.gasPrice,
        nonce,
      };

      if (project.isNFT) {
        tx.gasLimit = signatureData.gasLimit;
      }

      const transaction = await signer.sendTransaction(tx);
      const state = await networkProvider.waitForTransaction(transaction.hash);

      if (state.status === REVERTED_TRANSACTION_CODE) {
        const completedTransaction = await networkProvider.getTransaction(transaction.hash);
        const code = await networkProvider.call(completedTransaction, completedTransaction.blockNumber);
        const reason = hex_to_ascii(code.substring(138));

        requestFailed(reason);
      } else {
        await refreshAccountAvailableAllocation();
        refreshTotalAllocation(contract, sale.id, sale.precision, (fulfilledAllocation) => {
          ProjectService.saveFulfilledAllocation(sale.id, fulfilledAllocation, signatureData.transactionToken)
            .catch((e) => {
              LoggerService.error('Error during saving data', e);
            });
        });

        if (componentMounted.current) {
          setLoading(false);
          setSubmitButtonName(SUBMIT_BUTTON_NAMES.SUCCESS);
        }

        setTimeout(() => {
          if (componentMounted.current) {
            setTokenInputValue('');
            setCurrencyInputValue('');
            setSubmitButtonName(SUBMIT_BUTTON_NAMES.BUY_NOW);
          }
        }, 2000);
      }
    } catch (error) {
      requestFailed(error);
    }
  };

  const requestFailed = (error?: any) => {
    if (componentMounted.current) {
      setLoading(false);
    }

    const userRejectedCode = 4001;

    if (error?.code === userRejectedCode) {
      if (componentMounted.current) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.REJECTED);
      }
    } else {
      if (componentMounted.current) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.FAILED);
      }
    }

    if (typeof error === 'string' && error.includes(EXCEEDING_ALLOCATION_ERROR_REASON)) {
      setExceedingAllocation(true);
    }

    setTimeout(() => {
      if (componentMounted.current) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.BUY_NOW);
        setExceedingAllocation(false);
      }
    }, 2000);
  };

  const onTransactionSend = async () => {
    checkSaleUnavailability();

    await WalletService.checkNetwork(project.chainId, wallet.network.chainId);
    await continuePurchasing();
  };

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    let timer: ReturnType<typeof setInterval>;

    setTotalAllocation(sale.fulfilledAllocation);
    setProgress(getProgressStatus(project, sale.fulfilledAllocation, sale.hardCap));
    checkNetwork();

    const daysDifferenceEnd = Math.ceil(DateTime.fromISO((project as any).projectEndAt).toUTC().diff(DateTime.now().toUTC(), 'days').days);
    const daysDifferenceStart = Math.ceil(DateTime.fromISO((project as any).projectStartAt).toUTC().diff(DateTime.now().toUTC(), 'days').days);

    const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    networkProvider.on('network', (newNetwork) => {
      if ( daysDifferenceStart <= 0 && daysDifferenceEnd <= 0) {
        return;
      }

      if (newNetwork && newNetwork.chainId === project.chainId) {
        refreshTotalAllocation(contract, sale.id, sale.precision);

        timer = setInterval(() => {
          refreshTotalAllocation(contract, sale.id, sale.precision);
        }, 6000);
      } else {
        clearIntervalTimer(timer);
      }
    });

    eventEmitter.subscribe(EVENTS.CONNECT_WALLET, processConnectApproveBuyActions);
    eventEmitter.subscribe(EVENTS.DISCONNECT_WALLET, resetTokenData);
    eventEmitter.subscribe(EVENTS.CHECK_APPROVE_STATUS, checkButtonState);
    eventEmitter.subscribe(EVENTS.APPROVE_TOKEN, checkSaleUnavailability);

    return () => {
      eventEmitter.unsubscribe(EVENTS.CONNECT_WALLET);
      eventEmitter.unsubscribe(EVENTS.DISCONNECT_WALLET);
      eventEmitter.unsubscribe(EVENTS.CHECK_APPROVE_STATUS);
      eventEmitter.unsubscribe(EVENTS.APPROVE_TOKEN);

      clearIntervalTimer(timer);

      componentMounted.current = false;
      networkProvider.off('network');
    };
  }, []);

  return (
    <div className={ classnames({ [st.sticky]: sticky }, st.wrapper) }>
      { image && (
        <div className={ st.avatar }>
          <Image
            src={ sale.headImage }
            alt="avatar"
          />
        </div>
      ) }

      <div className={ classnames({ [st.sticky]: sticky }, st.content ) }>
        <p className={ classnames(st.goal, balanceFontSizeClass, 'c-fw-500') }>{ goal }</p>

        <Box
          className={ st.info }
          mt={ 2 }
        >
          <Box
            className={ st['info-item'] }
            mb={ .5 }
          >
            <span className="c-font-14-19 c-font-color-2">Sale date:</span>

            <div className={ st['info-decor'] } />

            { !!saleDate && !!saleDate.startSale && saleDate.isTheSameDate &&
              <p className="c-font-14-19 c-font-color c-nowrap c-text-right">{ saleDate.startSale } - { saleDate.endSale } UTC</p>
            }

            { !!saleDate && !!saleDate.startSale && !saleDate.isTheSameDate &&
              <div className="c-font-14-19 c-font-color c-nowrap c-text-right">
                <p>{ saleDate.startSale } UTC</p>

                <p>{ saleDate.endSale } UTC</p>
              </div>
            }

            { !saleDate &&
              <div className="c-font-14-19 c-font-color c-nowrap c-text-right">TBA</div>
            }
          </Box>

          <Box
            className={ st['info-item'] }
            mb={ .5 }
          >
            <p className="c-font-14-19 c-font-color-2">Price:</p>

            <div className={ st['info-decor'] } />

            <p className="c-font-14-19 c-font-color c-nowrap c-text-right">
              { !!sale.pricePerToken && `1 ${ project.isNFT? 'NFT' : project.tokenSymbol } = ${ HelperService.addNumberSeparator(sale.pricePerToken) } ${ project.projectCurrency }` }
              { !sale.pricePerToken && 'TBA' }
            </p>
          </Box>

          { !sale.hideAllocation &&
            <>
              <Box
                className={ st['info-item'] }
                mb={ .5 }
              >
                <p className="c-font-14-19 c-font-color-2">Min/Max allocation:</p>

                <div className={ st['info-decor'] } />

                <p className="c-font-14-19 c-font-color c-nowrap c-text-right">{ minMaxAllocation } { project.isNFT ? 'NFT' : project.projectCurrency }</p>
              </Box>

              { !!availableAllocation
                && wallet.isConnected
                && allowanceInfo.isTokenApproved
                && !isSaleUnavailable
                && totalAllocation !== sale.hardCap
                && (
                  <Box
                    className={ st['info-item'] }
                    mb={ .5 }
                  >
                    <p className="c-font-14-19 c-font-color-2">Available allocation:</p>

                    <div className={ st['info-decor'] } />

                    <p className="c-font-14-19 c-font-color c-nowrap c-text-right">{ HelperService.addNumberSeparator(Math.round(availableAllocation)) } { project.isNFT ? 'NFT' : project.projectCurrency }</p>
                  </Box>
                )
              }
            </>
          }

          { !sale.hideProgress &&
            <Box className={st['info-item']} mt={1.5}>
              <p className="c-font-14-20">
                <span className="c-font-color-3">
                  { progress === 100
                    ? HelperService.addNumberSeparator(sale.hardCap)
                    : HelperService.addNumberSeparator(Math.floor(totalAllocation * 1000) / 1000)}
                </span>

                <Box
                  component="span"
                  className="c-font-color-2"
                  ml={.5}
                >/ { HelperService.addNumberSeparator(sale.hardCap) } { project.isNFT ? 'NFT' : project.projectCurrency }</Box>
              </p>

              <p className="c-font-14-20 c-font-color-3">{ progress.toFixed(2) }%</p>
            </Box>
          }

          {!sale.hideProgress &&
            <Box
              className={ st['progress-bar'] }
              mt={ 0.5 }
              mb={ 2 }
            >
              <div className={ st.progress } style={ { width: `${ progress.toFixed(2) }%` } }/>
            </Box>
          }

          { wallet.isConnected
            && saleDate
            && progress !== 100
            && !whitelistingState
            && (
              allowanceInfo.isTokenApproved && salePeriod && !project.withWhitelist
              || allowanceInfo.isTokenApproved && whitelistedCandidate
              || !salePeriod
            )
            && Date.now() < projectEndDateTimestamp
            && (
              <Calculator
                project={ project }
                sale={ sale }
                totalAllocation={ totalAllocation }
                availableAllocation={ availableAllocation }
                tokenInputValue={ tokenInputValue }
                currencyError={ currencyError }
                tokenError={ tokenError }
                allowanceInfo={ allowanceInfo }
                currencyInputValue={ currencyInputValue }
                setTokenInputValue={ setTokenInputValue }
                setCurrencyInputValue={ setCurrencyInputValue }
                setTokenError={ setTokenError }
                setCurrencyError={ setCurrencyError }
                setIsStickyMenuInvalid={ setIsStickyMenuInvalid }
              />
            )
          }

          { new Date() > new Date(project.projectEndAt) && saleDate ? (
            <div className={ classnames(st['label-wrapper'], 'c-user-select-none') }>
              <p className={ st.label }>
                <span className="c-font-color c-fw-500">SALE ENDED!</span>
              </p>
            </div>
          ) : progress === 100 && !exceedingAllocation && saleDate ? (
            <div className={ classnames(st['label-wrapper'], 'c-user-select-none') }>
              <p className={ st.label }>
                <span className="c-font-color c-fw-500">SOLD OUT!</span>
              </p>
            </div>
          ) : (
            <Box mt={ 'auto' }>
              { (isDesktop || isMobile && submitButtonName === SUBMIT_BUTTON_NAMES.APPLY_NOW) && (
                <Button
                  className="c-full-width"
                  style={ buttonStyle }
                  loading={ loadingStatus }
                  disabled={ isDisabled }
                  onClick={ processButtonClick }
                >
                  { submitButtonName }
                </Button>
              ) }

              { exceedingAllocation &&
                <Box
                  className="c-font-14-20 c-text-center c-text-error"
                  mt={ .5 }
                >Goal of pre-sale has been reached</Box>
              }
            </Box>
          ) }
        </Box>
      </div>
    </div>
  );
};

StickyMenu.defaultProps = {
  image: true,
  sticky: false,
} as Partial<MenuParams>;
