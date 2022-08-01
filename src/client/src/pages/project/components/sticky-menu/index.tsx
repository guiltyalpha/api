import React, { useEffect, useState, useRef } from 'react';
import { TransactionRequest } from '@ethersproject/abstract-provider/src.ts';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import { isDesktop, isMobile } from 'react-device-detect';
import { Box } from '@mui/material';
import classnames from 'classnames';
import * as ethers from 'ethers';
import { DateTime } from 'luxon';

import { approveToken, checkTokenAllowance, resetTokenInfo } from '@store/reducers/allowance';
import { fetchWalletData, updateWhitelistingCandidateState } from '@store/reducers/wallet';
import { AppDispatch, RootState, store } from '@store/store';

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

import { ButtonType, MenuParams, SaleData, WalletData, WalletTokenData } from '@models';

import { Button, Image } from '@components';

import { Calculator } from '../calculator';

import st from './sticky-menu.module.css';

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
  const STABLECOIN_UNITS = [
    'USDT',
    'BUSD',
  ];

  const SUBMIT_BUTTON_NAMES = {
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

  const subscribeEndDateTimestamp = +new Date(project.subscribeEndAt);
  const projectStartDateTimestamp = +new Date(project.projectStartAt);
  const projectEndDateTimestamp = +new Date(project.projectEndAt);

  const componentMounted = useRef(true);

  const wallet = useSelector((state: RootState) => state.wallet);
  let tokenInfo = useSelector((state: RootState) => state.allowance);
  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [isSaleUnavailable, setIsSaleUnavailable] = useState<boolean>(false);
  const [exceedingAllocation, setExceedingAllocation] = useState<boolean>(false);
  const [submitButtonName, setSubmitButtonName] = useState<string>(
    checkWhitelistingState()
      ? SUBMIT_BUTTON_NAMES.APPLY_NOW
      : SUBMIT_BUTTON_NAMES.CONNECT_WALLET);
  const [totalAllocation, setTotalAllocation] = useState<number>(0);
  const [availableAllocation, setAvailableAllocation] = useState<number>(0);
  const [currencyInputValue, setCurrencyInputValue] = useState<string>('');
  const [tokenInputValue, setTokenInputValue] = useState<string>('');
  const [tokenError, setTokenError] = useState<string>('');
  const [currencyError, setCurrencyError] = useState<string>('');

  const saleDate = getSaleDate(project.projectStartAt, project.projectEndAt);
  const minMaxAllocation = `${HelperService.addNumberSeparator(sale.minAllocation)} / ${HelperService.addNumberSeparator(sale.maxAllocation)}`;
  const hardcap = `${HelperService.addNumberSeparator(sale.hardCap)}`;
  const pricePerToken = `${HelperService.addNumberSeparator(sale.pricePerToken)}`;
  const isNFT = project.isNFT;
  const buttonName = submitButtonName;

  const tokenCurrency = project.tokenSymbol;
  const currency = project.projectCurrency;
  const goal = `${hardcap} ${isNFT ? 'NFT' : currency}`;

  let balanceFontSizeClass = 'c-font-16-22';

  balanceFontSizeClass = goal.length < 21 ? 'c-font-20-28' : balanceFontSizeClass;
  balanceFontSizeClass = goal.length < 13 ? 'c-font-32-42' : balanceFontSizeClass;

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    let timer: ReturnType<typeof setInterval>;

    setTotalAllocation(sale.fulfilledAllocation);
    setProgress(getProgressStatus(sale.fulfilledAllocation));

    if (wallet.isConnected) {
      checkWhitelistCandidate();

      WalletService.checkNetwork(project.chainId, wallet.network.chainId)
        .then(() => {
          return dispatch(checkTokenAllowance({
            projectCurrencyAbi,
            projectAddress: project.projectAddress,
            projectChainId: project.chainId,
            projectCurrencyAddress: project.projectCurrencyAddress,
            amount: allowance,
          }));
        })
        .then(async (data) => {
          const tokenData = data.payload as WalletTokenData;

          await checkButtonState({ walletData: wallet, tokenData });
        });
    }

    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    const daysDifferenceEnd = Math.ceil(DateTime.fromISO((project as any).projectEndAt).toUTC().diff(DateTime.now().toUTC(), 'days').days);
    const daysDifferenceStart = Math.ceil(DateTime.fromISO((project as any).projectStartAt).toUTC().diff(DateTime.now().toUTC(), 'days').days);

    provider.on('network', (newNetwork) => {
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
      provider.off('network');
    };
  }, []);

  function clearIntervalTimer(timer: ReturnType<typeof setInterval>) {
    if (timer) {
      clearInterval(timer);
    }
  }

  function resetTokenData() {
    if (componentMounted.current) {
      dispatch(resetTokenInfo);
      setSubmitButtonName(checkWhitelistingState()
        ? SUBMIT_BUTTON_NAMES.APPLY_NOW
        : SUBMIT_BUTTON_NAMES.CONNECT_WALLET);
    }
  }

  function checkWhitelistCandidate() {
    if (project.withWhitelist) {
      WalletService.ethereum.request({ method: 'eth_requestAccounts' })
        .then(([address]: [string]) => {
          return WhitelistingService.checkWhitelistCandidate(project.id, address);
        })
        .then(({ isWalletWhitelisted }: { isWalletWhitelisted: boolean }) => {
          dispatch(updateWhitelistingCandidateState(isWalletWhitelisted));
        })
        .catch((e: any) => {
          LoggerService.error('Error during candidate check', e);
        });
    }
  }

  async function processButtonClick() {
    if (checkWhitelistingState()) {
      window.open(`/whitelisting/${projectLinkTitle}`, '_blank', 'noopener,noreferrer');
      wallet.isConnected
        ? localStorage.setItem(HelperService.WALLET_CONNECTION_KEY, 'true')
        : localStorage.removeItem(HelperService.WALLET_CONNECTION_KEY);
      return;
    }

    await processConnectApproveBuyActions();
  }

  async function processConnectApproveBuyActions() {
    const walletDispatchData = await dispatch(fetchWalletData());

    if (!WalletService.ethereum) return;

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

      //TODO: Rethink and improve it
      tokenInfo = tokenData;

      eventEmitter.dispatch(EVENTS.CHECK_APPROVE_STATUS, { walletData, tokenData });
      return;
    }

    if (wallet.isConnected && !tokenInfo.isTokenApproved) {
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
      const transactionHash = data.payload as string;

      if (transactionHash) {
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

    if (wallet.isConnected && tokenInfo.isTokenApproved) {
      await onTransactionSend();
    }
  }

  function getSaleDate(projectStartAt: Date | string | null, projectEndAt: Date | string | null): SaleData {
    if (!projectStartAt || !projectEndAt) return null;

    const projectStartAtDate = new Date(projectStartAt);
    const projectEndAtDate = new Date(projectEndAt);
    const isTheSameDate = projectStartAtDate.getUTCDate() === projectEndAtDate.getUTCDate()
      && projectStartAtDate.getUTCMonth() === projectEndAtDate.getUTCMonth()
      && projectStartAtDate.getUTCFullYear() === projectEndAtDate.getUTCFullYear();

    return {
      isTheSameDate,
      startSale: DateService.formatDateAndTime(projectStartAtDate),
      endSale: isTheSameDate ? DateService.formatTime(projectEndAtDate) : DateService.formatDateAndTime(projectEndAtDate),
    };
  }

  function getProgressStatus(fulfilled: number): number {
    const state = fulfilled / sale.hardCap * 100;

    if (!project || !sale.hardCap) return 0;

    return state > MAX_SOLD_OUT_PROGRESS_VALUE ? 100 : state;
  }

  function refreshTotalAllocation(smartContract: ethers.ethers.Contract, saleId: number, currencyDecimals: number, cb?: (ff: number) => void) {
    smartContract.getTokenSaleInfo(saleId.toString())
      .then((data: any) => {
        const fulfilledAllocationNumber = ethers.utils.formatUnits(data.fulfilledAllocation, currencyDecimals);
        const fulfilledAllocation = WalletService.toNumber(fulfilledAllocationNumber);
        const fulfilled = isNFT ? fulfilledAllocation : fulfilledAllocation * sale.pricePerToken;

        if (componentMounted.current) {
          setTotalAllocation(fulfilled);
          setProgress(getProgressStatus(fulfilled));
        }

        if (typeof cb === 'function') cb(fulfilled);
      })
      .catch((err: any) => LoggerService.error('Failed smart contract dara request', err));
  }

  async function refreshAccountAvailableAllocation() {
    const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });

    contract.getTokenSaleParticipantInfo(sale.id.toString(), address)
      .then((data: any) => {
        const boughtAllocationNumber = ethers.utils.formatUnits(data.boughtAllocation, sale.precision);
        const boughtAllocation = WalletService.toNumber(boughtAllocationNumber);
        const bought = isNFT ? boughtAllocation : boughtAllocation * sale.pricePerToken;

        if (componentMounted.current) {
          setAvailableAllocation(+sale.maxAllocation - bought);
        }
      })
      .catch((err: any) => {
        LoggerService.error('Failed smart contract data request', err);
        setTimeout(() => {
          refreshAccountAvailableAllocation();
        }, 5000);
      });
  }

  function checkSaleUnavailability(): boolean {
    if (!project || !project.projectStartAt || !project.projectEndAt) return true;

    const now = Date.now();
    const isWhitelisted = store.getState().wallet.isWhitelisted;
    let isUnavailable = false;
    let buttonName = SUBMIT_BUTTON_NAMES.BUY_NOW;

    if (project.withWhitelist && checkSalePeriod() && !isWhitelisted) {
      isUnavailable = true;
      buttonName = SUBMIT_BUTTON_NAMES.NOT_WHITELISTED;
    }

    if (now >= subscribeEndDateTimestamp && now < projectStartDateTimestamp) {
      isUnavailable = true;
    }

    if (componentMounted.current) {
      setSubmitButtonName(buttonName);
      setIsSaleUnavailable(isUnavailable);
    }

    return isUnavailable;
  }

  function checkWhitelistingPeriodEnd(): boolean {
    const now = Date.now();

    return project.subscribeEndAt
      && now <= subscribeEndDateTimestamp;
  }

  function checkSalePeriod(): boolean {
    const now = Date.now();

    return project.projectStartAt && project.projectEndAt
      && now >= projectStartDateTimestamp
      && now <= projectEndDateTimestamp;
  }

  function checkWhitelistingState(): boolean {
    return project.withWhitelist && checkWhitelistingPeriodEnd() && !store.getState().wallet.isWhitelisted;
  }

  function checkWhitelistedCandidate(): boolean {
    return project.withWhitelist && checkSalePeriod() && store.getState().wallet.isWhitelisted;
  }

  function hex_to_ascii(str: string): string {
    const hex  = str.toString();
    let text = '';

    for (let n = 0; n < hex.length; n += 2) {
      text += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
    }
    return text;
  }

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

  function requestFailed(error?: any) {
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
  }

  async function onTransactionSend() {
    checkSaleUnavailability();

    await WalletService.checkNetwork(project.chainId, wallet.network.chainId);
    await continuePurchasing();
  }

  function checkApproveDates(): boolean {
    return new Date() > new Date(project.projectStartAt) && new Date() < new Date(project.projectEndAt);
  }

  async function checkButtonState({ walletData, tokenData }: {walletData: WalletData, tokenData: WalletTokenData}) {
    if (walletData.address) {
      if (!checkSaleUnavailability() && tokenData && !tokenData.isTokenApproved && checkApproveDates()) {
        setSubmitButtonName(`Approve ${project.projectCurrency}`);
      } else if (!checkSaleUnavailability() && checkWhitelistingState()) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.APPLY_NOW);
      } else if (!checkSaleUnavailability() && project.withWhitelist && checkWhitelistingPeriodEnd() && store.getState().wallet.isWhitelisted) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.APPLIED);
      }

      await refreshAccountAvailableAllocation();
    }
  }

  const validateOnTokenChange = (value: number | null, currency: number): void => {
    if (!project || value === null) return;

    if (componentMounted.current) {
      setTokenError('');
      setCurrencyError('');
      setIsStickyMenuInvalid(false);
    }

    if (currency > (tokenInfo.balance)) {
      if (componentMounted.current) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('Not enough money on balance to participate in pre-sale');
      }
    }

    if (isNFT) {
      if (sale.minAllocation && value < +sale.minAllocation) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setTokenError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        }

        return;
      }

      if (value > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setTokenError('Available allocation exceeded');
        }

        return;
      }
    } else {
      if (sale.minAllocation && currency < +sale.minAllocation) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setCurrencyError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        }

        return;
      }

      if (currency > availableAllocation || currency > (sale.hardCap - totalAllocation)) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setCurrencyError('Available allocation exceeded');
        }

        return;
      }
    }

    return;
  };

  const validateOnCurrencyChange = (value: number | null, token: number): void => {
    if (!project || value === null) return;

    if (componentMounted.current) {
      setTokenError('');
      setCurrencyError('');
      setIsStickyMenuInvalid(false);
    }

    if (value > (tokenInfo.balance)) {
      if (componentMounted.current) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('Not enough money on balance to participate in pre-sale');
      }
    }

    if (isNFT) {
      if (sale.minAllocation && token < +sale.minAllocation) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setTokenError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        }

        return;
      }

      if (token > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setTokenError('Available allocation exceeded');
        }

        return;
      }
    } else {
      if (sale.minAllocation && value < +sale.minAllocation) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setCurrencyError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        }

        return;
      }

      if (value > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        if (componentMounted.current) {
          setIsStickyMenuInvalid(true);
          setCurrencyError('Available allocation exceeded');
        }

        return;
      }
    }

    return;
  };

  const onTokenChange = () => {
    return (data: NumberFormatValues, sourceInfo?: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      if (componentMounted.current) {
        setTokenInputValue(formattedValue);

        if (sourceInfo?.source === 'prop') return;

        const value = sale?.pricePerToken ? sale.pricePerToken * floatValue : 0;
        const rounderIndex = STABLECOIN_UNITS.includes(project.projectCurrency) ? 100 : 1000000;
        const inputValue = value === 0 ? '' : Math.ceil(value * rounderIndex) / rounderIndex;

        setCurrencyInputValue(HelperService.addNumberSeparator(inputValue));
        validateOnTokenChange(data.floatValue, value);
      }
    };
  };

  const getDecimalScale = () => {
    return STABLECOIN_UNITS.includes(project.projectCurrency) ? 2 : 6;
  };

  const onCurrencyChange = () => {
    return (data: NumberFormatValues, sourceInfo?: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      if (sourceInfo?.source === 'prop') return;

      if (componentMounted.current) {
        setCurrencyInputValue(formattedValue);

        const value = sale?.pricePerToken ? floatValue / sale.pricePerToken : 0;
        const inputValue = value === 0 ? '' : Math.floor(value * 100) / 100;

        setTokenInputValue(HelperService.addNumberSeparator(inputValue));
        validateOnCurrencyChange(data.floatValue, value);
      }
    };
  };

  const onMaxClick = () => {
    const value = availableAllocation > (sale.hardCap - totalAllocation) ? sale.hardCap - totalAllocation : availableAllocation;

    if (value < 0.00001) return;

    const formattedValue = HelperService.addNumberSeparator(value);
    const changeFn = isNFT ? onTokenChange() : onCurrencyChange();

    changeFn({ floatValue: value, formattedValue, value: formattedValue });
  };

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
              {!!sale.pricePerToken && `1 ${isNFT ? 'NFT' : tokenCurrency} = ${pricePerToken} ${currency}`}
              {!sale.pricePerToken && 'TBA'}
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

                <p className="c-font-14-19 c-font-color c-nowrap c-text-right">{ minMaxAllocation } { isNFT ? 'NFT' : currency }</p>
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

                    <p className="c-font-14-19 c-font-color c-nowrap c-text-right">{ HelperService.addNumberSeparator(Math.round(availableAllocation)) } { isNFT ? 'NFT' : currency }</p>
                  </Box>
                )
              }
            </>
          }

          {!sale.hideProgress &&
            <Box className={st['info-item']} mt={1.5}>
              <p className="c-font-14-20">
                <span className="c-font-color-3">
                  {progress === 100
                    ? HelperService.addNumberSeparator(sale.hardCap)
                    : HelperService.addNumberSeparator(Math.floor(totalAllocation * 1000) / 1000)}
                </span>

                <Box
                  component="span"
                  className="c-font-color-2"
                  ml={.5}
                >/ {hardcap} {isNFT ? 'NFT' : currency}</Box>
              </p>

              <p className="c-font-14-20 c-font-color-3">{progress.toFixed(2)}%</p>
            </Box>
          }

          {!sale.hideProgress &&
            <Box
              className={ st['progress-bar'] }
              mt={ 0.5 }
              mb={ 2 }
            >
              <div className={st.progress} style={{ width: `${progress.toFixed(2)}%` }}/>
            </Box>
          }

          { wallet.isConnected
            && saleDate
            && progress !== 100
            && !checkWhitelistingState()
            && (
              tokenInfo.isTokenApproved && checkSalePeriod() && !project.withWhitelist
              || tokenInfo.isTokenApproved && checkWhitelistedCandidate()
              || !checkSalePeriod()
            )
            && Date.now() < projectEndDateTimestamp
            && (
              <Calculator
                isNFT={ isNFT }
                tokenCurrency={ tokenCurrency }
                tokenInputValue={ tokenInputValue }
                currencyError={ currencyError }
                tokenError={ tokenError }
                currencyInputValue={ currencyInputValue }
                currency={ currency }
                getDecimalScale={ getDecimalScale }
                onTokenChange={ onTokenChange }
                onCurrencyChange={ onCurrencyChange }
                onMaxClick={ onMaxClick }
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
              { (isDesktop || isMobile && buttonName === SUBMIT_BUTTON_NAMES.APPLY_NOW) && (
                <Button
                  className="c-full-width"
                  style={ buttonStyle[buttonName] || 'primary' }
                  loading={ wallet.status === 'pending' || tokenInfo.status === 'pending' || loading }
                  disabled={ loading
                    || (( isSaleUnavailable || isStickyMenuInvalid || !availableAllocation ) && wallet.status === 'fulfilled'
                    || wallet.isConnected && tokenInfo.status === 'idle' && !tokenInfo.isTokenApproved
                    || (
                      wallet.isConnected
                      && tokenInfo.isTokenApproved
                      && checkSalePeriod()
                      && (
                        ( !tokenInputValue || tokenInputValue === '0' )
                        || ( !currencyInputValue || currencyInputValue === '0' )
                      )
                    ))
                    || wallet.isConnected && !checkWhitelistingState() && !checkSalePeriod()
                  }
                  onClick={ processButtonClick }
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
} as Partial<MenuParams>;
