import React, { useEffect, useState } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import * as ethers from 'ethers';
import { Box } from '@mui/material';
import { TransactionRequest } from '@ethersproject/abstract-provider/src.ts';

import './StickyMenu.scss';
import { NumberInput } from '@base/project-page/components';
import { ProjectService } from '@base/project-page/services';
import { Button, Icon } from '@shared/components';
import { DateService, HelperService, WalletService } from '@shared/services';
import { fetchWalletData } from '@store/reducers/wallet';
import { AppDispatch, RootState } from '@store/store';
import { LoggerService } from '@core/services';
import { approveToken, checkTokenAllowance, resetTokenInfo } from '@store/reducers/allowance';
import { MenuParams, SaleData, WalletData, WalletTokenData } from '@shared/models';
import eventEmitter, { EVENTS } from '@core/services/EventEmitter';

function StickyMenu({ project, sale, contract, projectCurrencyAbi, allowance }: MenuParams) {
  const wallet = useSelector((state: RootState) => state.wallet);
  let tokenInfo = useSelector((state: RootState) => state.allowance);
  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>('0%');
  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [isSaleUnavailable, setIsSaleUnavailable] = useState<boolean>(false);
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
  const balanceClasses = `${balanceFontSizeClass} c-flex c-goal c-flex-items-center c-flex-center`;

  const error: React.RefObject<HTMLElement> = React.createRef();

  const SUBMIT_BUTTON_NAMES = {
    CONNECT_WALLET: 'Connect Wallet',
    BUY_NOW: 'Buy Now',
    SALE_ENDED: 'Sale Ended',
    SUCCESS: 'Success',
    REJECTED: 'Rejected',
    FAILED: 'Failed',
  };

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    let timer: ReturnType<typeof setInterval>;

    if (wallet.isConnected) {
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

    getCurrencyDecimals()
      .then((decimals: number) => {
        refreshTotalAllocation(contract, sale.id, decimals);
        provider.on('network', (newNetwork) => {
          if (newNetwork && newNetwork.chainId === project.chainId) {
            refreshTotalAllocation(contract, sale.id, decimals);
            timer = setInterval(() => {
              refreshTotalAllocation(contract, sale.id, decimals);
            }, 6000);
          } else {
            clearStateOnNetworkChange();
            clearIntervalTimer(timer);
          }
        });
      });

    eventEmitter.subscribe(EVENTS.CONNECT_WALLET, processConnectWallet);
    eventEmitter.subscribe(EVENTS.DISCONNECT_WALLET, resetTokenData);
    eventEmitter.subscribe(EVENTS.CHECK_APPROVE_STATUS, checkButtonState);
    eventEmitter.subscribe(EVENTS.APPROVE_TOKEN, checkApproveTokenState);

    return function cleanup() {
      eventEmitter.unsubscribe(EVENTS.CONNECT_WALLET);
      eventEmitter.unsubscribe(EVENTS.DISCONNECT_WALLET);
      eventEmitter.unsubscribe(EVENTS.CHECK_APPROVE_STATUS);
      eventEmitter.unsubscribe(EVENTS.APPROVE_TOKEN);

      clearIntervalTimer(timer);

      provider.off('network');
    };
  }, []);

  function clearIntervalTimer(timer: ReturnType<typeof setInterval>) {
    if (timer) {
      clearInterval(timer);
    }
  }

  function clearStateOnNetworkChange() {
    setTotalAllocation(0);
    setProgress('0%');
  }

  function resetTokenData() {
    dispatch(resetTokenInfo);
    setSubmitButtonName(SUBMIT_BUTTON_NAMES.CONNECT_WALLET);
  }

  async function processConnectWallet() {
    await WalletService.checkNetwork(project.chainId, wallet.network.chainId);

    if (!wallet.isConnected) {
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

  async function getCurrencyDecimals(): Promise<number> {
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(project.projectCurrencyAddress, projectCurrencyAbi, signer);

    return contract.decimals();
  }

  const getProgressStatus = (fulfilled: number) => {
    return project && sale.hardCap ? Math.round((fulfilled / sale.hardCap) * 100) : 0;
  };

  function refreshTotalAllocation(smartContract: ethers.ethers.Contract, saleId: number, currencyDecimals: number) {
    smartContract.getTokenSaleInfo(saleId.toString())
      .then((data: any) => {
        const fulfilledAllocationNumber = ethers.utils.formatUnits(data.fulfilledAllocation, currencyDecimals);
        const fulfilledAllocation = WalletService.toNumber(fulfilledAllocationNumber);
        const fulfilled = isNFT ? fulfilledAllocation : fulfilledAllocation * sale.pricePerToken;

        totalAllocationValue = fulfilled;
        setTotalAllocation(fulfilled);
        setProgress(`${getProgressStatus(fulfilled)}%`);
      })
      .catch((err: any) => LoggerService.warn('Failed smart contract dara request', err));
  }

  async function refreshAccountAvailableAllocation(tokenData: WalletTokenData) {
    const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });

    contract.getTokenSaleParticipantInfo(sale.id.toString(), address)
      .then((data: any) => {
        const boughtAllocationNumber = ethers.utils.formatUnits(data.boughtAllocation, tokenData.decimals);

        setAvailableAllocation(+sale.maxAllocation - WalletService.toNumber(boughtAllocationNumber));
      })
      .catch((err: any) => {
        LoggerService.warn('Failed smart contract data request', err);
        setTimeout(() => {
          refreshAccountAvailableAllocation(tokenData);
        }, 5000);
      });
  }

  function checkSaleUnavailability(): boolean {
    if (!project || !project.projectStartAt || !project.projectEndAt) return true;

    let isUnavailable = false;
    let buttonName = SUBMIT_BUTTON_NAMES.BUY_NOW;

    if (totalAllocationValue >= sale.hardCap) {
      isUnavailable = true;
      buttonName = SUBMIT_BUTTON_NAMES.SALE_ENDED;
    }

    if (new Date() < new Date(project.projectStartAt)) {
      isUnavailable = true;
    }

    if (new Date() >= new Date(project.projectEndAt)) {
      buttonName = SUBMIT_BUTTON_NAMES.SALE_ENDED;
      isUnavailable = true;
    }

    setSubmitButtonName(buttonName);
    setIsSaleUnavailable(isUnavailable);
    return isUnavailable;
  }

  const continuePurchasing = async () => {
    setLoading(true);

    const value = tokenInputValue;

    try {
      const signature = await ProjectService.postGetSignature(sale.id, { wallet: wallet.address, amount: parseFloat(value) || 0 });
      const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
      const feeData = await provider.getFeeData();
      const nonce = await provider.getTransactionCount(wallet.address, 'latest');
      const signer = provider.getSigner(wallet.address);

      const tx: TransactionRequest = {
        data: signature,
        from: wallet.address,
        to: project.projectAddress,
        value: project.projectCurrency ? 0 : ethers.utils.parseUnits(value, 18),
        maxFeePerGas: feeData.maxFeePerGas,
        gasLimit: ethers.utils.hexlify(40000000),
        nonce,
      };

      const transaction = await signer.sendTransaction(tx);

      const state = await provider.waitForTransaction(transaction.hash);
      const revertedTransactionCode = 0;

      if (state.status === revertedTransactionCode) {
        requestFailed(error);
      } else {
        await refreshAccountAvailableAllocation(tokenInfo);

        setLoading(false);

        setSubmitButtonName(SUBMIT_BUTTON_NAMES.SUCCESS);
        setTimeout(() => {
          setSubmitButtonName(SUBMIT_BUTTON_NAMES.BUY_NOW);
        }, 2000);
      }
    } catch (error) {
      requestFailed(error);
    }
  };

  function requestFailed(error?: any) {
    setLoading(false);
    const userRejectedCode = 4001;

    if (error?.code === userRejectedCode) {
      setSubmitButtonName(SUBMIT_BUTTON_NAMES.REJECTED);
    } else {
      setSubmitButtonName(SUBMIT_BUTTON_NAMES.FAILED);
    }

    setTimeout(() => {
      setSubmitButtonName(SUBMIT_BUTTON_NAMES.BUY_NOW);
    }, 2000);
  }

  async function onTransactionSend() {
    checkSaleUnavailability();

    await WalletService.checkNetwork(project.chainId, wallet.network.chainId);
    await continuePurchasing();
  }

  async function checkButtonState({ walletData, tokenData }: {walletData: WalletData, tokenData: WalletTokenData}) {
    if (walletData.address) {
      if (!checkSaleUnavailability() && tokenData && !tokenData.isTokenApproved) {
        setSubmitButtonName(`Approve ${project.projectCurrency}`);
      }

      await refreshAccountAvailableAllocation(tokenData);
    }
  }

  async function checkApproveTokenState(isApproved: boolean) {
    if (isApproved) {
      checkSaleUnavailability();
    }
  }

  const validateOnTokenChange = (value: number | null, currency: number): void => {
    if (!project || value === null) return;

    setTokenError('');
    setCurrencyError('');
    setIsStickyMenuInvalid(false);

    if (currency > (tokenInfo.balance)) {
      setIsStickyMenuInvalid(true);
      setCurrencyError('Not enough money on balance to participate in pre-sale');
    }

    if (isNFT) {
      if (sale.minAllocation && value < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setTokenError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        return;
      }

      if (value > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        setIsStickyMenuInvalid(true);
        setTokenError('Available allocation exceeded');
        return;
      }
    } else {
      if (sale.minAllocation && currency < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        return;
      }

      if (currency > availableAllocation) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('Available allocation exceeded');
        return;
      }
    }

    return;
  };

  const validateOnCurrencyChange = (value: number | null, token: number): void => {
    if (!project || value === null) return;

    setTokenError('');
    setCurrencyError('');
    setIsStickyMenuInvalid(false);

    if (value > (tokenInfo.balance)) {
      setIsStickyMenuInvalid(true);
      setCurrencyError('Not enough money on balance to participate in pre-sale');
    }

    if (isNFT) {
      if (sale.minAllocation && token < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setTokenError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        return;
      }

      if (token > availableAllocation || value > (sale.hardCap - totalAllocation)) {
        setIsStickyMenuInvalid(true);
        setTokenError('Available allocation exceeded');
        return;
      }
    } else {
      if (sale.minAllocation && value < +sale.minAllocation) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('The allocation you’ve entered is not enough. Please check the amount for minimum allocation.');
        return;
      }

      if (value > availableAllocation) {
        setIsStickyMenuInvalid(true);
        setCurrencyError('Available allocation exceeded');
        return;
      }
    }

    return;
  };

  const onTokenChange = () => {
    return (data: NumberFormatValues, sourceInfo: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      setTokenInputValue(formattedValue);

      if (sourceInfo.source === 'prop') return;

      const value = sale?.pricePerToken ? sale.pricePerToken * floatValue : 0;
      const inputValue = value === 0 ? '' : value;

      setCurrencyInputValue(HelperService.addNumberSeparator(inputValue));
      validateOnTokenChange(data.floatValue, value);
    };
  };

  const onCurrencyChange = () => {
    return (data: NumberFormatValues, sourceInfo: SourceInfo) => {
      const { floatValue = 0, formattedValue } = data;

      if (sourceInfo.source === 'prop') return;

      setCurrencyInputValue(formattedValue);

      const value = sale?.pricePerToken ? floatValue / sale.pricePerToken : 0;
      const inputValue = value === 0 ? '' : value;

      setTokenInputValue(HelperService.addNumberSeparator(inputValue));
      validateOnCurrencyChange(data.floatValue, value);
    };
  };

  return (
    <div className="c-sticky-menu-wrap">
      <img className="c-menu-avatar" src={sale.headImage} alt="Token avatar" />
      <div className="c-sticky-menu">
        <div className={balanceClasses}>
          {!isNFT && !!projectCurrencyIcon &&
            <img className="c-token-avatar c-vertical-middle" src={projectCurrencyIcon} alt={currency}/>
          }
          <Box className="c-font-bold" ml={1.25}>{goal}</Box>
        </div>
        <Box className="c-menu-info" mt={2}>
          {!!saleDate && (
            <Box mt={1.25} className="c-flex-between c-flex-items-center">
              <span className="c-text-gray c-font-14-20">Sale date:</span>
              {saleDate.isTheSameDate &&
                <span className="c-font-14-20 c-nowrap">{saleDate.startSale} - {saleDate.endSale} UTC</span>
              }
              {!saleDate.isTheSameDate &&
                <span className="c-font-14-20 c-nowrap">
                  <div>{saleDate.startSale} UTC</div>
                  <div>{saleDate.endSale} UTC</div>
                </span>
              }
            </Box>
          )}
          <Box mt={1.25} className="c-flex-between c-flex-items-center">
            <span className="c-text-gray c-font-14-20">Price:</span>
            <span className="c-font-14-20 c-nowrap">{`1 ${tokenCurrency} = ${pricePerToken} ${currency}`}</span>
          </Box>
          {false &&
            <>
              <Box mt={1.25} className="c-flex-between c-flex-items-center">
                <span className="c-text-gray c-font-14-20">Min/Max allocation:</span>
                <span className="c-font-14-20 c-nowrap">{minMaxAllocation} {currency}</span>
              </Box>
              {!!availableAllocation && wallet.isConnected && tokenInfo.isTokenApproved && !isSaleUnavailable && totalAllocation !== sale.hardCap && (
                <Box mt={1.25} className="c-flex-between c-flex-items-center">
                  <span className="c-text-gray c-font-14-20">Available allocation:</span>
                  <span className="c-font-14-20 c-nowrap">{HelperService.addNumberSeparator(isNFT ? availableAllocation : availableAllocation * sale.pricePerToken)} {currency}</span>
                </Box>
              )}
            </>
          }
          <>
            <Box mt={3.75} className="c-flex-between">
              <span className="c-font-14-20">{HelperService.addNumberSeparator(totalAllocation)} / {hardcap} {isNFT ? 'NFT' : currency}</span>
              <span className="c-font-14-20">{progress}</span>
            </Box>
            <Box mt={0.5} className="c-progress-bar">
              <div className="c-progress" style={{ width: progress }} />
            </Box>
          </>
          <div className="c-calculator">
            {wallet.isConnected && (tokenInfo.isTokenApproved || tokenInfo.status === 'idle' && !tokenInfo.isTokenApproved) && !isSaleUnavailable && totalAllocation !== sale.hardCap &&
              <>
                <Box mt={2.5} className="c-text-field-wrap">
                  <div className="c-text-field-currency c-font-20-28">
                    {!isNFT && !!tokenAvatar &&
                      <img className="c-token-avatar c-vertical-middle" src={tokenAvatar} alt={tokenCurrency} />
                    } <span className="c-vertical-middle">{tokenCurrency}</span>
                  </div>
                  <NumberInput
                    decimalScale={isNFT ? 0 : 2}
                    className="c-text-field c-full-width"
                    value={tokenInputValue}
                    onValueChange={onTokenChange()}
                  />
                  <Box mt={0.5} className="c-font-14-20 c-text-error">{tokenError}</Box>
                </Box>
                <Box mt={0.5} className="c-text-center">
                  {!isNFT &&
                    <Icon name="arrows-exchange" className="c-vertical-middle"/>
                  }
                  {isNFT &&
                    <Icon name="arrow-down-exchange" className="c-vertical-middle"/>
                  }
                </Box>
                <Box mt={0.5} className="c-text-field-wrap">
                  <div className="c-text-field-currency c-font-20-28">
                    {!!projectCurrencyIcon &&
                      <img className="c-token-avatar c-vertical-middle" src={projectCurrencyIcon} alt={currency}/>
                    } <span className="c-vertical-middle">{currency}</span>
                  </div>
                  <NumberInput
                    decimalScale={2}
                    disabled={isNFT}
                    className="c-text-field c-full-width"
                    value={currencyInputValue}
                    onValueChange={onCurrencyChange()}
                  />
                  <Box mt={0.5} className="c-font-14-20 c-text-error">{currencyError}</Box>
                </Box>
              </>
            }
          </div>
          <Box className="c-menu-button-wrap" mt={2.5}>
            <Button
              className="c-full-width"
              type="primary"
              loading={wallet.status === 'pending' || tokenInfo.status === 'pending' || loading}
              disabled={
                ( isSaleUnavailable || isStickyMenuInvalid || !availableAllocation ) && wallet.status === 'fulfilled'
                || wallet.isConnected && tokenInfo.status === 'idle' && !tokenInfo.isTokenApproved
                || (
                  wallet.isConnected
                  && tokenInfo.isTokenApproved
                  && (
                    ( !tokenInputValue || tokenInputValue === '0' )
                    || ( !currencyInputValue || currencyInputValue === '0' )
                  )
                )
              }
              onClick={processConnectWallet}
            >
              {buttonName}
            </Button>
            <Box mt={0.5} className="c-font-14-20 c-text-error" ref={error}/>
            {wallet.isConnected && (totalAllocation === sale.hardCap) &&
              <Box mt={0.5} className="c-sale-end-error c-font-14-20 c-text-error">Goal of pre-sale has been reached</Box>
            }
          </Box>
        </Box>
      </div>
    </div>
  );
}

export default StickyMenu;
