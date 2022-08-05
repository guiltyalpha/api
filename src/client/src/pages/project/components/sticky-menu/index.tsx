import React, { useEffect, useState, useMemo, useRef } from 'react';
import { TransactionRequest } from '@ethersproject/abstract-provider/src.ts';
import { useDispatch, useSelector } from 'react-redux';
import { isDesktop, isMobile } from 'react-device-detect';
import { Box } from '@mui/material';
import classnames from 'classnames';
import * as ethers from 'ethers';
import { DateTime } from 'luxon';

import { GetProject } from '@common/interfaces';

import { fetchWalletData } from '@store/reducers/wallet';
import { AppDispatch, RootState, store } from '@store/store';

import { ProjectService } from '@pages/project/services';

import {
  LoggerService,
  HelperService,
  WalletService,
} from '@services';

import { ButtonType, ProjectSale, SaleData, WalletTokenData } from '@models';

import { Button, Image } from '@components';

import { Calculator } from '../calculator';

import st from './sticky-menu.module.css';

const SUBMIT_BUTTON_NAMES = {
  SWITCH_NETWORK: 'Switch Network',
  CONNECT_WALLET: 'Connect Wallet',
  BUY_NOW: 'Buy Now',
  APPLY_NOW: 'Apply Now',
  SUCCESS: 'Success',
  APPLIED: 'Applied',
  NOT_WHITELISTED: 'Wallet is not whitelisted',
  REJECTED: 'Rejected',
  FAILED: 'Failed',
};

const buttonStyle: {[key: string]: ButtonType} = {
  [SUBMIT_BUTTON_NAMES.APPLIED]: 'checked-disabled',
  [SUBMIT_BUTTON_NAMES.SUCCESS]: 'checked',
  [SUBMIT_BUTTON_NAMES.REJECTED]: 'error',
  [SUBMIT_BUTTON_NAMES.FAILED]: 'error',
};

const REVERTED_TRANSACTION_CODE = 0;
const MAX_SOLD_OUT_PROGRESS_VALUE = 99.995;
const EXCEEDING_ALLOCATION_ERROR_REASON = 'You\'re exceeding total remaining allocation';

type Props = {
  project: GetProject
  sale: ProjectSale
  contract: ethers.Contract
  allowanceContract: ethers.Contract
  allowance: number
  image?: boolean
  sticky?: boolean
  projectLinkTitle: string
  isWhitelisted: boolean
  saleDate: SaleData
  whitelistedCandidate: boolean
  whitelistingState: boolean
  ifWhitelistingPeriodEnd: boolean
  tokenInfo: WalletTokenData
  approveLoading: boolean
  approveToken: () => void
  setTokenInfo: React.Dispatch<React.SetStateAction<WalletTokenData>>
}

export const StickyMenu = ({
  project,
  sale,
  contract,
  allowanceContract,
  allowance,
  image,
  sticky,
  projectLinkTitle,
  isWhitelisted,
  saleDate,
  whitelistedCandidate,
  whitelistingState,
  ifWhitelistingPeriodEnd,
  tokenInfo,
  approveLoading,
  approveToken,
  setTokenInfo,
}: Props) => {
  const componentMounted = useRef(true);

  const dispatch = useDispatch<AppDispatch>();
  const wallet = useSelector((state: RootState) => state.wallet);

  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [isSucssess, setIsSucssess] = useState<boolean>(false);
  const [isRejected, setIsRejected] = useState<boolean>(false);
  const [isFailed, setIsFailed] = useState<boolean>(false);

  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [exceedingAllocation, setExceedingAllocation] = useState<boolean>(false);
  const [totalAllocation, setTotalAllocation] = useState<number>(0);
  const [availableAllocation, setAvailableAllocation] = useState<number>(0);
  const [currencyInputValue, setCurrencyInputValue] = useState<string>('');
  const [tokenInputValue, setTokenInputValue] = useState<string>('');

  const subscribeEndDateTimestamp = useMemo(() => (+new Date(project.subscribeEndAt)), [project.subscribeEndAt]);
  const projectStartDateTimestamp = useMemo(() => (+new Date(project.projectStartAt)), [project.projectStartAt]);
  const projectEndDateTimestamp = useMemo(() => (+new Date(project.projectEndAt)), [project.projectEndAt]);

  const hardcap = useMemo(() => {
    const hardcap = `${ HelperService.addNumberSeparator(sale.hardCap) }`;
    // console.log('hardcap:', hardcap);

    return hardcap;
  }, [sale.hardCap]);

  const goal = useMemo(() => {
    const goal = `${ hardcap } ${ project.isNFT ? 'NFT' : project.projectCurrency }`;
    // console.log('goal:', goal);

    return goal;
  }, [hardcap, project.isNFT]);

  const balanceFontSizeClass = useMemo(() => {
    return goal.length < 13 ? 'c-font-32-42' : 'c-font-16-22';
  }, [goal]);

  const approveDates = useMemo(() => {
    return new Date() > new Date(project.projectStartAt) && new Date() < new Date(project.projectEndAt);
  }, [project.projectStartAt, project.projectEndAt]);

  const ifDifferentNetwork = useMemo(() => {
    const { network } = store.getState().wallet;

    return project.chainId !== network.chainId;
  }, [wallet, project]);

  const isSaleUnavailable = useMemo(() => {
    if (!project || !project.projectStartAt || !project.projectEndAt) return true;

    const now = Date.now();
    let isUnavailable = false;

    if (project.withWhitelist && saleDate.isSalePeriod && !isWhitelisted) {
      isUnavailable = true;
    }

    if (now >= subscribeEndDateTimestamp && now < projectStartDateTimestamp) {
      isUnavailable = true;
    }

    return isUnavailable;
  }, [project, saleDate, isWhitelisted,  subscribeEndDateTimestamp, projectStartDateTimestamp]);

  const isShowCalculator = useMemo(() => {
    if(!tokenInfo.isTokenApproved && approveDates) return false;

    return wallet.isConnected
    && saleDate
    && progress !== 100
    && !whitelistingState
    && (
      tokenInfo.isTokenApproved && saleDate.isSalePeriod && !project.withWhitelist
      || tokenInfo.isTokenApproved && whitelistedCandidate
      || !saleDate.isSalePeriod
    )
    && Date.now() < projectEndDateTimestamp
    && !ifDifferentNetwork;
  }, [wallet, saleDate, tokenInfo, project, progress, approveDates, whitelistingState, projectEndDateTimestamp, ifDifferentNetwork]);

  const isButtonLoading = useMemo(() => {
    const { status } = store.getState().wallet;
    // console.log('isButtonLoading', status);

    return status === 'pending' || tokenInfo.status === 'pending' || approveLoading || loading;
  }, [wallet, tokenInfo, loading, approveLoading])

  const isButtonDisabled = useMemo(() => {
    const { isConnected, status } = store.getState().wallet;
    // console.log('status', status);

    if(loading || approveLoading || tokenInfo.status === 'pending') return true;

    // console.log('ifDifferentNetwork', ifDifferentNetwork);
    if(ifDifferentNetwork) return false;

    if(!tokenInfo.isTokenApproved && approveDates) return false;

    // console.log('isSaleUnavailable', isSaleUnavailable);
    if(isSaleUnavailable && status === 'fulfilled') return true;

    // console.log('isStickyMenuInvalid', isStickyMenuInvalid);
    if(isStickyMenuInvalid && status === 'fulfilled') return true;

    // console.log('availableAllocation', !availableAllocation);
    if(!availableAllocation && status === 'fulfilled') return true;

    // console.log('tokenInfo.status', tokenInfo.status);
    // console.log('tokenInfo.isTokenApproved', tokenInfo.isTokenApproved);
    if(isConnected && tokenInfo.status === 'idle' && !tokenInfo.isTokenApproved) return true;

    // console.log('tokenInfo.isTokenApproved', tokenInfo.isTokenApproved);
    // console.log('saleDate.isSalePeriod', saleDate.isSalePeriod);
    // console.log('tokenInputValue', !tokenInputValue);
    // console.log('tokenInputValue === 0', tokenInputValue === '0');
    if(isConnected && tokenInfo.isTokenApproved && saleDate.isSalePeriod && ((!tokenInputValue || tokenInputValue === '0')) || (!currencyInputValue || currencyInputValue === '0')) return true;

    // console.log('whitelistingState', !whitelistingState);
    // console.log('saleDate.isSalePeriod', saleDate.isSalePeriod);
    if(isConnected && !whitelistingState && !saleDate.isSalePeriod) return false;
    return false;
  }, [
    wallet,
    loading,
    approveLoading,
    isSaleUnavailable,
    isStickyMenuInvalid,
    availableAllocation,
    approveDates,
    tokenInfo,
    saleDate,
    tokenInputValue,
    currencyInputValue,
    whitelistingState
  ]);

  const buttonName = useMemo(() => {
    const { isConnected } = store.getState().wallet;

    if (!WalletService.ethereum || !isConnected) {
      return SUBMIT_BUTTON_NAMES.CONNECT_WALLET
    }

    if(ifDifferentNetwork) {
      return SUBMIT_BUTTON_NAMES.SWITCH_NETWORK;
    }

    if (project.withWhitelist && saleDate.isSalePeriod && !isWhitelisted) {
      return SUBMIT_BUTTON_NAMES.NOT_WHITELISTED;
    }

    if(isSucssess) {
      return SUBMIT_BUTTON_NAMES.SUCCESS;
    }

    if(isRejected) {
      return SUBMIT_BUTTON_NAMES.REJECTED;
    }

    if(isFailed) {
      return SUBMIT_BUTTON_NAMES.FAILED;
    }

    if(!tokenInfo.isTokenApproved && approveDates) {
      return `Approve ${ project.projectCurrency }`;
    }

    if(whitelistingState) {
      return SUBMIT_BUTTON_NAMES.APPLY_NOW;
    }

    if(project.withWhitelist && ifWhitelistingPeriodEnd && isWhitelisted) {
      return SUBMIT_BUTTON_NAMES.APPLIED;
    }

    return SUBMIT_BUTTON_NAMES.BUY_NOW;
  }, [
    wallet,
    project,
    saleDate,
    tokenInfo,
    isWhitelisted,
    whitelistingState,
    ifWhitelistingPeriodEnd,
    approveDates,
    ifDifferentNetwork,
    isSucssess,
    isRejected,
    isFailed
  ]);

  const handleButtonClick = async () => {
    if (buttonName === SUBMIT_BUTTON_NAMES.CONNECT_WALLET) {
      await dispatch(fetchWalletData());

      const { network } = store.getState().wallet;

      if(project.chainId === network.chainId) {
        await checkAllowance();
      }

      return;
    }

    const { network } = store.getState().wallet;

    if(buttonName === SUBMIT_BUTTON_NAMES.SWITCH_NETWORK) {
      const status = await WalletService.checkNetwork(project.chainId, network.chainId);

      if(status === 'changed') {
        await checkAllowance();
      }

      return;
    }

    if (whitelistingState) {
      // console.log("whitelistingState", whitelistingState);

      window.open(`/whitelisting/${ projectLinkTitle }`, '_blank', 'noopener,noreferrer');

      const { isConnected } = store.getState().wallet;

      isConnected
        ? localStorage.setItem(HelperService.WALLET_CONNECTION_KEY, 'true')
        : localStorage.removeItem(HelperService.WALLET_CONNECTION_KEY);
      return;
    }

    // console.log(project.chainId, network.chainId);

    if (!tokenInfo.isTokenApproved) {
      approveToken();

      return;
    }

    if (tokenInfo.isTokenApproved) {
      await onTransactionSend();

      return;
    }
  };

  const getProgressStatus = (fulfilled: number): number => {
    const state = fulfilled / sale.hardCap * 100;

    if (!project || !sale.hardCap) return 0;

    return state > MAX_SOLD_OUT_PROGRESS_VALUE ? 100 : state;
  }

  const refreshTotalAllocation = async (smartContract: ethers.ethers.Contract, saleId: number, currencyDecimals: number, cb?: (ff: number) => void) => {
    // console.log('refreshTotalAllocation');

    try {
      const data = await smartContract.getTokenSaleInfo(saleId.toString());
      const fulfilledAllocationNumber = ethers.utils.formatUnits(data.fulfilledAllocation, currencyDecimals);
      const fulfilledAllocation = WalletService.toNumber(fulfilledAllocationNumber);
      const fulfilled = project.isNFT ? fulfilledAllocation : fulfilledAllocation * sale.pricePerToken;

      if (componentMounted.current) {
        setTotalAllocation(fulfilled);
        setProgress(getProgressStatus(fulfilled));
      }

      if (typeof cb === 'function') cb(fulfilled);
    } catch (error) {
      LoggerService.error('Failed refreshTotalAllocation', error)
    }
  };

  const refreshAccountAvailableAllocation = async () => {
    // console.log('refreshAccountAvailableAllocation');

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
      LoggerService.error('Failed refreshAccountAvailableAllocation', error);

      setTimeout(() => {
        refreshAccountAvailableAllocation();
      }, 5000);
    }
  };

  // Todo check this logic
  const continuePurchasing = async () => {
    if (componentMounted.current) {
      setLoading(true);
    }

    const value = tokenInputValue.replace(',', '');

    try {
      const signatureData = await ProjectService.postGetSignature(sale.id, { wallet: wallet.address, amount: parseFloat(value) || 0 });
      const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
      const feeData = await provider.getFeeData();
      const nonce = await provider.getTransactionCount(wallet.address, 'latest');
      const signer = provider.getSigner(wallet.address);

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
      const state = await provider.waitForTransaction(transaction.hash);

      if (state.status === REVERTED_TRANSACTION_CODE) {
        const completedTransaction = await provider.getTransaction(transaction.hash);
        const code = await provider.call(completedTransaction, completedTransaction.blockNumber);
        const reason = HelperService.hex_to_ascii(code.substring(138));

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

          setIsSucssess(true);
        }

        setTimeout(() => {
          if (componentMounted.current) {
            setTokenInputValue('');
            setCurrencyInputValue('');

            setIsSucssess(false);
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
        setIsRejected(true);
      }
    } else {
      if (componentMounted.current) {
        setIsFailed(true);
      }
    }

    if (typeof error === 'string' && error.includes(EXCEEDING_ALLOCATION_ERROR_REASON)) {
      setExceedingAllocation(true);
    }

    setTimeout(() => {
      if (componentMounted.current) {
        setIsRejected(false);
        setIsFailed(false);

        setExceedingAllocation(false);
      }
    }, 2000);
  }

  const checkAllowance = async () => {
    setTokenInfo({
      ...tokenInfo,
      status: 'pending',
    })

    const { balance, decimals, isTokenApproved } = await WalletService.checkAllowance(allowanceContract, project.projectAddress, allowance);

    setTokenInfo({
      status: 'fulfilled',
      balance,
      isTokenApproved,
      decimals,
    });
  }

  const onTransactionSend = async () => {
    try {
      const { network } = store.getState().wallet;

      if(project.chainId !== network.chainId) {
        await WalletService.checkNetwork(project.chainId, network.chainId);
      }

      await continuePurchasing();
    } catch (error) {
      LoggerService.error('Failed during onTransactionSend', error);
    }
  }

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    let timer: ReturnType<typeof setInterval>;

    setTotalAllocation(sale.fulfilledAllocation);
    setProgress(getProgressStatus(sale.fulfilledAllocation));

    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    const daysDifferenceEnd = Math.ceil(DateTime.fromISO((project as any).projectEndAt).toUTC().diff(DateTime.now().toUTC(), 'days').days);
    const daysDifferenceStart = Math.ceil(DateTime.fromISO((project as any).projectStartAt).toUTC().diff(DateTime.now().toUTC(), 'days').days);

    provider.on('network', (newNetwork) => {
      if ( daysDifferenceStart <= 0 && daysDifferenceEnd <= 0) {
        return;
      }

      if (contract && newNetwork && newNetwork.chainId === project.chainId) {
        refreshAccountAvailableAllocation();

        refreshTotalAllocation(contract, sale.id, sale.precision);

        timer = setInterval(() => {
          refreshTotalAllocation(contract, sale.id, sale.precision);
        }, 6000);
      } else {
        HelperService.clearIntervalTimer(timer);
      }
    });

    return () => {
      HelperService.clearIntervalTimer(timer);

      componentMounted.current = false;
      provider.off('network');
    };
  }, [wallet.network]);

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
              { !!sale.pricePerToken && `1 ${ project.isNFT ? 'NFT' : project.tokenSymbol } = ${ HelperService.addNumberSeparator(sale.pricePerToken) } ${ project.projectCurrency }`}
              { !sale.pricePerToken && 'TBA'}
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

                <p className="c-font-14-19 c-font-color c-nowrap c-text-right">{ `${ HelperService.addNumberSeparator(sale.minAllocation) } / ${ HelperService.addNumberSeparator(sale.maxAllocation) }` } { project.isNFT ? 'NFT' : project.projectCurrency }</p>
              </Box>

              { !!availableAllocation
                && wallet.isConnected
                && tokenInfo.isTokenApproved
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
            <Box className={ st['info-item'] } mt={ 1.5 }>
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
                >/ { hardcap } { project.isNFT ? 'NFT' : project.projectCurrency}</Box>
              </p>

              <p className="c-font-14-20 c-font-color-3">{progress.toFixed(2)}%</p>
            </Box>
          }

          { !sale.hideProgress &&
            <Box
              className={ st['progress-bar'] }
              mt={ 0.5 }
              mb={ 2 }
            >
              <div className={st.progress} style={{ width: `${progress.toFixed(2)}%` }}/>
            </Box>
          }

          { isShowCalculator && (
            <Calculator
              project={ project }
              sale={ sale }
              availableAllocation={ availableAllocation }
              totalAllocation={ totalAllocation }
              tokenInputValue={ tokenInputValue }
              currencyInputValue={ currencyInputValue }
              tokenInfo={ tokenInfo }
              setIsStickyMenuInvalid={ setIsStickyMenuInvalid }
              setTokenInputValue={ setTokenInputValue }
              setCurrencyInputValue={ setCurrencyInputValue }
            />
          ) }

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
              { (isDesktop || isMobile && buttonName === SUBMIT_BUTTON_NAMES.APPLY_NOW) && (
                <Button
                  className="c-full-width"
                  style={ buttonStyle[buttonName] || 'primary' }
                  loading={ isButtonLoading }
                  disabled={ isButtonDisabled }
                  onClick={ handleButtonClick }
                >
                  { buttonName }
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
} as Partial<Props>;
