import React, { useEffect, useState, useRef } from 'react';
import { TransactionRequest } from '@ethersproject/abstract-provider/src.ts';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
import classnames from 'classnames';
import * as ethers from 'ethers';
import { DateTime } from 'luxon';

import { approveToken, checkTokenAllowance, resetTokenInfo } from '@store/reducers/allowance';
import { fetchWalletData } from '@store/reducers/wallet';
import { AppDispatch, RootState } from '@store/store';

import { ProjectService } from '@pages/project/services';
import { WhitelistingService } from '@pages/whitelisting/services';

import { EVENTS } from '@services/EventEmitter';
import {
  LoggerService,
  DateService,
  HelperService,
  WalletService,
  eventEmitter
} from '@services';

import { MenuParams, SaleData, WalletData, WalletTokenData } from '@models';

import { Button, Icon, Image } from '@components';

import { NumberInput } from './number-input';

import st from './sticky-menu.module.css';

export const StickyMenu = ({
  project,
  sale,
  contract,
  projectCurrencyAbi,
  allowance,
  image,
  sticky,
  isProjects,
  projectLinkTitle
}: MenuParams) => {
  const componentMounted = useRef(true);
  const navigate = useNavigate();

  const wallet = useSelector((state: RootState) => state.wallet);
  let tokenInfo = useSelector((state: RootState) => state.allowance);
  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>('0%');
  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [isSaleUnavailable, setIsSaleUnavailable] = useState<boolean>(false);
  const [isWhitelistingCandidate, setIsWhitelistingCandidate] = useState<boolean>(null);
  const [submitButtonName, setSubmitButtonName] = useState<string>('Connect Wallet');
  const [totalAllocation, setTotalAllocation] = useState<number>(0);
  const [availableAllocation, setAvailableAllocation] = useState<number>(0);
  const [currencyInputValue, setCurrencyInputValue] = useState<string>('');
  const [tokenInputValue, setTokenInputValue] = useState<string>('');
  const [tokenError, setTokenError] = useState<string>('');
  const [currencyError, setCurrencyError] = useState<string>('');

  let totalAllocationValue = 0;

  const saleDate = getSaleDate(project.projectStartAt, project.projectEndAt);
  const minMaxAllocation = `${HelperService.addNumberSeparator(sale.minAllocation)} / ${HelperService.addNumberSeparator(sale.maxAllocation)}`;
  const tokenAvatar = project.tokenAvatar;
  const projectCurrencyIcon = project.projectCurrencyIcon;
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

  const error: React.RefObject<HTMLElement> = React.createRef();

  const STABLECOIN_UNITS = [
    'USDT',
    'BUSD',
  ];

  const SUBMIT_BUTTON_NAMES = {
    CONNECT_WALLET: 'Connect Wallet',
    BUY_NOW: 'Buy Now',
    SALE_ENDED: 'Sale Ended',
    APPLY_NOW: 'Apply Now',
    SUCCESS: 'Success',
    REJECTED: 'Rejected',
    FAILED: 'Failed',
  };

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    let timer: ReturnType<typeof setInterval>;

    setTotalAllocation(sale.fulfilledAllocation);
    setProgress(`${getProgressStatus(sale.fulfilledAllocation)}%`);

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
      if( daysDifferenceStart <= 0 && daysDifferenceEnd <= 0) {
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

    eventEmitter.subscribe(EVENTS.CONNECT_WALLET, processConnectWallet);
    eventEmitter.subscribe(EVENTS.DISCONNECT_WALLET, resetTokenData);
    eventEmitter.subscribe(EVENTS.CHECK_APPROVE_STATUS, checkButtonState);
    eventEmitter.subscribe(EVENTS.APPROVE_TOKEN, checkApproveTokenState);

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
      setSubmitButtonName(SUBMIT_BUTTON_NAMES.CONNECT_WALLET);
    }
  }

  function checkWhitelistCandidate() {
    if (project.withWhitelist) {
      WalletService.ethereum.request({ method: 'eth_requestAccounts' })
        .then(([address]: [string]) => {
          return WhitelistingService.checkWhitelistCandidate(project.id, address);
        })
        .then(({ isWalletWhitelisted }: { isWalletWhitelisted: boolean }) => {
          setIsWhitelistingCandidate(isWalletWhitelisted);
        })
        .catch((e: any) => {
          LoggerService.error('Error during candidate check', e);
        });
    }
  }

  async function processConnectWallet() {
    const state = await WalletService.checkNetwork(project.chainId, wallet.network.chainId);

    if (state === 'rejected') return;

    if (!wallet.isConnected) {
      checkWhitelistCandidate();

      const walletDispatchData = await dispatch(fetchWalletData());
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

    if (wallet.isConnected && project.withWhitelist && checkWhitelistingPeriod() && !isWhitelistingCandidate) {
      navigate(`/whitelisting/${projectLinkTitle}`);
      return;
    }

    if (wallet.isConnected && !tokenInfo.isTokenApproved) {
      const { payload: approved } = await dispatch(approveToken({
        projectCurrencyAbi,
        projectAddress: project.projectAddress,
        projectChainId: project.chainId,
        projectCurrencyAddress: project.projectCurrencyAddress,
        amount: allowance,
      }));

      eventEmitter.dispatch(EVENTS.APPROVE_TOKEN, approved);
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

  function getProgressStatus(fulfilled: number) {
    return project && sale.hardCap ? Math.round((fulfilled / sale.hardCap) * 100) : 0;
  }

  function refreshTotalAllocation(smartContract: ethers.ethers.Contract, saleId: number, currencyDecimals: number, cb?: (ff: number) => void) {
    smartContract.getTokenSaleInfo(saleId.toString())
      .then((data: any) => {
        const fulfilledAllocationNumber = ethers.utils.formatUnits(data.fulfilledAllocation, currencyDecimals);
        const fulfilledAllocation = WalletService.toNumber(fulfilledAllocationNumber);
        const fulfilled = isNFT ? fulfilledAllocation : fulfilledAllocation * sale.pricePerToken;

        totalAllocationValue = fulfilled;

        if (componentMounted.current) {
          setTotalAllocation(fulfilled);
          setProgress(`${getProgressStatus(fulfilled)}%`);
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

    const now = new Date();
    let isUnavailable = false;
    let buttonName = SUBMIT_BUTTON_NAMES.BUY_NOW;

    if (Math.round(totalAllocationValue) >= sale.hardCap) {
      isUnavailable = true;
      buttonName = SUBMIT_BUTTON_NAMES.SALE_ENDED;
    }

    if (now < new Date(project.subscribeStartAt)) {
      isUnavailable = true;
      buttonName = SUBMIT_BUTTON_NAMES.APPLY_NOW;
    }

    if (now >= new Date(project.subscribeEndAt) && now < new Date(project.projectStartAt)) {
      isUnavailable = true;
    }

    if (now >= new Date(project.projectEndAt)) {
      buttonName = SUBMIT_BUTTON_NAMES.SALE_ENDED;
      isUnavailable = true;
    }

    if (componentMounted.current) {
      setSubmitButtonName(buttonName);
      setIsSaleUnavailable(isUnavailable);
    }

    return isUnavailable;
  }

  function checkWhitelistingPeriod(): boolean {
    return project.subscribeStartAt && project.subscribeEndAt
      && new Date() >= new Date(project.subscribeStartAt)
      && new Date() <= new Date(project.subscribeEndAt);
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
        maxFeePerGas: feeData.maxFeePerGas,
        nonce,
      };

      if (project.isNFT) {
        tx.gasLimit = signatureData.gasLimit;
      }

      const transaction = await signer.sendTransaction(tx);

      const state = await provider.waitForTransaction(transaction.hash);
      const revertedTransactionCode = 0;

      if (state.status === revertedTransactionCode) {
        requestFailed(error);
      } else {
        await refreshAccountAvailableAllocation();
        refreshTotalAllocation(contract, sale.id, sale.precision, (fulfilledAllocation) => {
          ProjectService.saveFulfilledAllocation(sale.id, fulfilledAllocation)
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

    setTimeout(() => {
      if (componentMounted.current) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.BUY_NOW);
      }
    }, 2000);
  }

  async function onTransactionSend() {
    checkSaleUnavailability();

    await WalletService.checkNetwork(project.chainId, wallet.network.chainId);
    await continuePurchasing();
  }

  async function checkButtonState({ walletData, tokenData }: {walletData: WalletData, tokenData: WalletTokenData}) {
    if (walletData.address) {
      if (!checkSaleUnavailability() && project.withWhitelist && new Date() < new Date(project.subscribeEndAt)) {
        setSubmitButtonName(SUBMIT_BUTTON_NAMES.APPLY_NOW);
      } else if (!checkSaleUnavailability() && tokenData && !tokenData.isTokenApproved) {
        setSubmitButtonName(`Approve ${ project.projectCurrency }`);
      }

      await refreshAccountAvailableAllocation();
    }
  }

  async function checkApproveTokenState(isApproved: boolean) {
    if (isApproved) {
      checkSaleUnavailability();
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
    return (data: NumberFormatValues, sourceInfo: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      if (componentMounted.current) {
        setTokenInputValue(formattedValue);

        if (sourceInfo.source === 'prop') return;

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
    return (data: NumberFormatValues, sourceInfo: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      if (sourceInfo.source === 'prop') return;

      if (componentMounted.current) {
        setCurrencyInputValue(formattedValue);

        const value = sale?.pricePerToken ? floatValue / sale.pricePerToken : 0;
        const inputValue = value === 0 ? '' : Math.floor(value * 100) / 100;

        setTokenInputValue(HelperService.addNumberSeparator(inputValue));
        validateOnCurrencyChange(data.floatValue, value);
      }
    };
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

      <div className={ st.content }>
        <div className={ classnames(st.goal, balanceFontSizeClass) }>
          { !isNFT && !!projectCurrencyIcon &&
            <Box
              className={ classnames(st['token-avatar'], 'c-vertical-middle') }
              component="img"
              mr={ 1.25 }
              src={ projectCurrencyIcon }
              alt={ currency }
            />
          }

          <p className="c-font-bold">{ goal }</p>
        </div>

        <Box
          className={ st.info }
          mt={ 2 }
        >
          { !!saleDate && (
            <Box
              className="c-flex-between c-flex-items-center"
              mt={ 1.25 }
            >
              <span className="c-text-gray c-font-14-20">Sale date:</span>

              { saleDate.isTheSameDate &&
                <span className="c-font-14-20 c-nowrap">{ saleDate.startSale } - { saleDate.endSale } UTC</span>
              }

              { !saleDate.isTheSameDate &&
                <span className="c-font-14-20 c-nowrap">
                  <div>{ saleDate.startSale } UTC</div>

                  <div>{ saleDate.endSale } UTC</div>
                </span>
              }
            </Box>
          )}

          <Box
            className="c-flex-between c-flex-items-center"
            mt={ 1.25 }
          >
            <span className="c-text-gray c-font-14-20">Price:</span>

            <span className="c-font-14-20 c-nowrap">{`1 ${isNFT ? 'NFT' : tokenCurrency} = ${pricePerToken} ${currency}`}</span>
          </Box>

          { !sale.hideAllocation &&
            <>
              <Box
                className="c-flex-between c-flex-items-center"
                mt={ 1.25 }
              >
                <span className="c-text-gray c-font-14-20">Min/Max allocation:</span>

                <span className="c-font-14-20 c-nowrap">{ minMaxAllocation } { isNFT ? 'NFT' : currency }</span>
              </Box>

              { !!availableAllocation
                && wallet.isConnected
                && tokenInfo.isTokenApproved
                && !isSaleUnavailable
                && totalAllocation !== sale.hardCap
                && (
                <Box
                  className="c-flex-between c-flex-items-center"
                  mt={ 1.25 }
                >
                  <span className="c-text-gray c-font-14-20">Available allocation:</span>

                  <span className="c-font-14-20 c-nowrap">{ HelperService.addNumberSeparator(Math.round(availableAllocation)) } { isNFT ? 'NFT' : currency }</span>
                </Box>
              )}
            </>
          }

          <>
            <Box
              className="c-flex-between"
              mt={ 3.75 }
            >
              <span className="c-font-14-20">{ HelperService.addNumberSeparator(Math.round(totalAllocation)) } / { hardcap } { isNFT ? 'NFT' : currency }</span>

              <span className="c-font-14-20">{ progress }</span>
            </Box>

            <Box
              className={ st['progress-bar'] }
              mt={ 0.5 }
            >
              <div className={ st.progress } style={{ width: progress }} />
            </Box>
          </>

          <div className={ st.calculator }>
            { wallet.isConnected && Math.round(totalAllocation) < sale.hardCap
              && (
                tokenInfo.isTokenApproved || tokenInfo.status === 'idle'
                && !tokenInfo.isTokenApproved
              )
              && !isSaleUnavailable
              && totalAllocation !== sale.hardCap
              && !checkWhitelistingPeriod()
              &&
              <>
                <Box
                  className={ st['text-field-wrap'] }
                  mt={ 2.5 }
                >
                  <div className={ classnames(st['text-field-currency'], 'c-font-20-28') }>
                    { !isNFT && !!tokenAvatar &&
                      <img
                        className={ classnames( st['token-avatar'], 'c-vertical-middle') }
                        src={ tokenAvatar }
                        alt={ isNFT ? 'NFT' : tokenCurrency }
                      />
                    }

                    <span className="c-vertical-middle">{ isNFT ? 'NFT' : tokenCurrency }</span>
                  </div>

                  <NumberInput
                    className={ classnames(st['text-field'], 'c-full-width') }
                    decimalScale={ isNFT ? 0 : 2 }
                    value={ tokenInputValue }
                    onValueChange={ onTokenChange() }
                  />

                  <Box
                    className="c-font-14-20 c-text-error"
                    mt={ 0.5 }
                  >{ tokenError }</Box>
                </Box>

                <Box
                  className="c-text-center"
                  mt={ 0.5 }
                >
                  { !isNFT &&
                    <Icon
                      className="c-vertical-middle"
                      name="arrows-exchange"
                    />
                  }

                  { isNFT &&
                    <Icon
                      className="c-vertical-middle"
                      name="arrow-down-exchange"
                    />
                  }
                </Box>

                <Box
                  className={ st['text-field-wrap'] }
                  mt={ 0.5 }
                >
                  <div className={ classnames(st['text-field-currency'], 'c-font-20-28') }>
                    { !!projectCurrencyIcon &&
                      <img
                        className={ classnames(st['token-avatar'], 'c-vertical-middle') }
                        src={ projectCurrencyIcon }
                        alt={ currency }
                      />
                    }

                    <span className="c-vertical-middle">{ currency }</span>
                  </div>

                  <NumberInput
                    className={ classnames(st['text-field'], 'c-full-width') }
                    decimalScale={ getDecimalScale() }
                    disabled={ isNFT }
                    value={ currencyInputValue }
                    onValueChange={ onCurrencyChange() }
                  />

                  <Box
                    className="c-font-14-20 c-text-error"
                    mt={ 0.5 }
                  >{ currencyError }</Box>
                </Box>
              </>
            }
          </div>

          { Math.round(totalAllocation) >= sale.hardCap && isProjects ? (
            <div className={ classnames(st['soldout-wrapper'], 'c-user-select-none') }>
              <p className={ st.soldout }>
                <span>Sold out!</span>
              </p>
            </div>
          ) : (
            <Box
              className={ st['button-wrap'] }
              mt={2.5}
            >
              <Button
                className="c-full-width"
                type="primary"
                loading={ wallet.status === 'pending' || tokenInfo.status === 'pending' || loading }
                disabled={
                  (( isSaleUnavailable || isStickyMenuInvalid || !availableAllocation ) && wallet.status === 'fulfilled'
                  || wallet.isConnected && tokenInfo.status === 'idle' && !tokenInfo.isTokenApproved
                  || (
                    wallet.isConnected
                    && tokenInfo.isTokenApproved
                    && (
                      ( !tokenInputValue || tokenInputValue === '0' )
                      || ( !currencyInputValue || currencyInputValue === '0' )
                    )
                  ))
                  && !checkWhitelistingPeriod()
                }
                onClick={ processConnectWallet }
              >
                { buttonName }
              </Button>

              <Box
              className="c-font-14-20 c-text-error"
              mt={ 0.5 }
              ref={ error }
            />

            { wallet.isConnected && (Math.round(totalAllocation) >= sale.hardCap) &&
              <Box
                className={ classnames(st['sale-end-error'], 'c-font-14-20 c-text-error' )}
                mt={ 0.5 }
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
  isProjects: false,
} as Partial<MenuParams>;
