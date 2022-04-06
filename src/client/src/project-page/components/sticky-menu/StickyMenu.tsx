import React, { useEffect, useState } from 'react';
import { NumberFormatValues } from 'react-number-format';
import { useDispatch, useSelector } from 'react-redux';
import * as ethers from 'ethers';
import { BigNumber } from 'ethers';
import { Box } from '@mui/material';

import './StickyMenu.scss';
import { Button, Icon } from '@shared/components';
import { NumberInput } from '@base/project-page/components';
import { DateService, WalletService } from '@shared/services';
import { ProjectService } from '@base/project-page/services';
import { TransactionRequest } from '@ethersproject/abstract-provider/src.ts';
import { fetchWalletData } from '@store/reducers/wallet';
import { GetProject } from '@common/interfaces';
import { RootState } from '@store/store';
import { LoggerService } from '@core/services';

function StickyMenu({ projectData, sale }: { projectData: { project: GetProject, abi: any }, sale: GetProject['sales'][0] }) {
  const { project, abi } = projectData;

  const wallet = useSelector((state: RootState) => state.wallet);
  const dispatch = useDispatch();

  const [progress, setProgress] = useState<string>();
  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [isSaleUnavailable, setIsSaleUnavailable] = useState<boolean>(false);
  const [isFormEditable, setIsFormEditable] = useState<boolean>(false);
  const [submitButtonName, setSubmitButtonName] = useState<string>('Connect Wallet');
  const [collected, setCollected] = useState<number>(0);
  const [availableAllocation, setAvailableAllocation] = useState<number>(0);
  const [contract, setContract] = useState<ethers.ethers.Contract>();

  const saleDate = `${getSaleDate(project.projectStartAt, project.projectEndAt)} UTC`;
  const minMaxAllocation = `${addNumberSeparator(sale.minAllocation)} / ${addNumberSeparator(sale.maxAllocation)}`;
  const tokenAvatar = project.tokenAvatar;
  const projectCurrencyIcon = project.projectCurrencyIcon;
  const hardcap = `${addNumberSeparator(sale.hardCap)}`;
  const pricePerToken = `${addNumberSeparator(sale.pricePerToken)}`;
  const status = wallet.status;
  const isNFT = project.isNFT;
  const buttonName = submitButtonName;

  const tokenCurrency = isNFT ? 'NFT' : project.tokenSymbol;
  const currency = isNFT ? 'NFT' : project.projectCurrency;
  const balanceFontSizeClass = hardcap?.length < 11 ? 'c-font-32-42' : 'c-font-20-28';
  const balanceClasses = `${balanceFontSizeClass} c-flex c-flex-items-center c-flex-center`;

  const tokenInput: React.RefObject<HTMLInputElement> = React.createRef();
  const tokenError: React.RefObject<HTMLElement> = React.createRef();
  const currencyInput: React.RefObject<HTMLInputElement> = React.createRef();
  const currencyError: React.RefObject<HTMLElement> = React.createRef();
  const error: React.RefObject<HTMLElement> = React.createRef();

  useEffect(() => {
    const contract = setupSmartContractData(abi, project.node, project.projectAddress);

    setContract(contract);
    refreshTotalAllocation(contract, project.id);
  }, []);

  function getSaleDate(projectStartAt: Date | string | null, projectEndAt: Date | string | null): string {
    if (!projectStartAt || !projectEndAt) return '';

    const projectStartAtDate = new Date(projectStartAt);
    const projectEndAtDate = new Date(projectEndAt);
    const isTheSameDate = projectStartAtDate.getUTCDate() === projectEndAtDate.getUTCDate()
      && projectStartAtDate.getUTCMonth() === projectEndAtDate.getUTCMonth()
      && projectStartAtDate.getUTCFullYear() === projectEndAtDate.getUTCFullYear();

    return isTheSameDate ?
      `${DateService.formatDateAndTime(projectStartAtDate)} - ${DateService.formatTime(projectEndAtDate)}` :
      `${DateService.formatDateAndTime(projectStartAtDate)} - ${DateService.formatDateAndTime(projectEndAtDate)}`;
  }

  function addNumberSeparator(data: number | string | null): string | null {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;

    return n.toLocaleString('en-US');
  }

  function refreshTotalAllocation(smartContract: ethers.ethers.Contract, projectId: number) {
    smartContract.getTokenSaleInfo(projectId)
      .then((data: any) => {
        setCollected(data.fulfilledAllocation.toString());
      })
      .catch((err: any) => LoggerService.warn('Failed smart contract dara request', err))
      .finally(() => {
        setTimeout(() => {
          refreshTotalAllocation(smartContract, projectId);
        }, 6000);
      });
  }

  function setupSmartContractData(abi: ethers.ethers.ContractInterface, nodeProviderData: string, contractAddress: string) {
    const node = new ethers.providers.JsonRpcProvider(nodeProviderData);

    return new ethers.Contract(contractAddress, abi, node);
  }

  const getProgressStatus = () => {
    return project && sale.hardCap ? Math.round((collected / sale.hardCap) * 100) : 0;
  };

  const refreshAccountAvailableAllocation = (address: string) => {
    contract.getTokenSaleParticipantInfo(project.id, address)
      .then((data: any) => {
        setAvailableAllocation(+sale.maxAllocation - +data.boughtAllocation.toString());
        setProgress(`${getProgressStatus()}%`);
      })
      .catch((err: any) => LoggerService.warn('Failed smart contract dara request', err));
  };

  const checkSaleUnavailability = (): boolean => {
    const isUnavailable = project?.projectStartAt && project.projectEndAt
      ? new Date() > new Date(project.projectEndAt)
      : true;

    setIsSaleUnavailable(isUnavailable);
    return isUnavailable;
  };

  const continuePurchasing = async () => {
    const signature = await ProjectService.postGetSignature(project.id, { wallet: wallet.address, amount: 1 });
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const gasPrice = await provider.getGasPrice();
    const nonce = await provider.getTransactionCount(wallet.address, 'latest');
    const signer = provider.getSigner(wallet.address);

    const tx: TransactionRequest = {
      data: signature,
      from: wallet.address,
      to: project.projectAddress,
      value: BigNumber.from(1),
      gasPrice,
      gasLimit: ethers.utils.hexlify(100000),
      nonce,
    };

    await signer.sendTransaction(tx);
  };

  const checkNetwork = () => {
    const id = project?.chainId;

    if (id && id !== wallet.network.chainId) {
      WalletService.switchNetwork(project.chainId)
        .then(() => {
          continuePurchasing();
        })
        .catch((err: any) => {
          LoggerService.warn('Network changing was declined by user', err);
        });
    }
  };

  const onBuy = async (errorTag: React.RefObject<HTMLElement>) => {
    if (checkSaleUnavailability() || collected === sale.hardCap) {
      setIsStickyMenuInvalid(true);
      setSubmitButtonName('Sale Ended');

      if (errorTag?.current) {
        errorTag.current.textContent = 'Goal of pre-sale has been reached';
      }
    }

    checkNetwork();
    continuePurchasing();
  };

  const connectWallet = async () => {
    dispatch(fetchWalletData());
    const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });

    // setAccountAddress(address);

    if (checkSaleUnavailability() || collected === sale.hardCap) {
      setIsStickyMenuInvalid(true);
      setSubmitButtonName('Sale Ended');
    } else {
      setSubmitButtonName('Buy Now');
    }

    setIsFormEditable(!isSaleUnavailable && collected !== sale.hardCap);
    refreshAccountAvailableAllocation(address);
  };

  const onClick = (errorTag: React.RefObject<HTMLElement>) => {
    return () => {
      wallet.isConnected ? onBuy(errorTag) : connectWallet();
    };
  };

  const inputChangeAndValidate = (input: React.RefObject<HTMLInputElement>, value: number, errorTag: React.RefObject<HTMLElement>, text: string) => {
    if (input.current) {
      input.current.value = addNumberSeparator(value);
    }

    if (errorTag?.current) {
      errorTag.current.textContent = text;
    }
  };

  const validate = (value: number | null, currency: number): string => {
    if (!project || value === null) return '';

    if (sale.minAllocation && value < +sale.minAllocation) {
      setIsStickyMenuInvalid(true);
      return 'The allocation you’ve entered is not enough. Please check the amount for minimum allocation.';
    }

    if (value > availableAllocation) {
      setIsStickyMenuInvalid(true);
      return 'Available allocation exceeded';
    }

    if (currency > parseFloat(wallet.balance)) {
      setIsStickyMenuInvalid(true);
      return 'Not enough money on balance to participate in pre-sale';
    }

    setIsStickyMenuInvalid(false);
    return '';
  };

  const validateCurrency = (value: number | null): string => {
    if (!project || value === null) return '';

    if (sale.minAllocation && value < +sale.minAllocation) {
      setIsStickyMenuInvalid(true);
      return 'The allocation you’ve entered is not enough. Please check the amount for minimum allocation.';
    }

    if (value > availableAllocation) {
      setIsStickyMenuInvalid(true);
      return 'Available allocation exceeded';
    }

    if (value > parseFloat(wallet.balance)) {
      setIsStickyMenuInvalid(true);
      return 'Not enough money on balance to participate in pre-sale';
    }

    setIsStickyMenuInvalid(false);
    return '';
  };

  const onTokenChange = (input: React.RefObject<HTMLInputElement>, errorTag: React.RefObject<HTMLElement>) => {
    return (data: NumberFormatValues) => {
      const { floatValue = 0 } = data;
      const value = sale?.pricePerToken ? sale.pricePerToken * floatValue : 0;

      inputChangeAndValidate(input, value, errorTag, validate(data.floatValue, value));
      // setTokenAmount(data.floatValue);
    };
  };

  const onCurrencyChange = (input: React.RefObject<HTMLInputElement>, errorTag: React.RefObject<HTMLElement>) => {
    return (data: NumberFormatValues) => {
      const { floatValue = 0 } = data;
      const value = sale?.pricePerToken ? floatValue / sale.pricePerToken : 0;

      inputChangeAndValidate(input, value, errorTag, validateCurrency(data.floatValue));
    };
  };

  return (
    <div className="c-sticky-menu-wrap">
      <img className="c-menu-avatar c-margin-auto" src={sale.headImage} alt="Token avatar" />
      <div className="c-sticky-menu">
        <div className={balanceClasses}>
          {!!projectCurrencyIcon &&
            <img className="c-token-avatar c-vertical-middle" src={projectCurrencyIcon} alt={currency}/>
          }
          <Box ml={1.25}>{hardcap} {currency}</Box>
        </div>
        <Box mt={2}>
          {saleDate && (
            <Box mt={1.25} className="c-flex-between c-flex-items-center">
              <span className="c-text-gray c-font-14-20">Sale date:</span>
              <span className="c-font-14-20 c-nowrap">{saleDate}</span>
            </Box>
          )}
          <Box mt={1.25} className="c-flex-between c-flex-items-center">
            <span className="c-text-gray c-font-14-20">Price:</span>
            <span className="c-font-14-20 c-nowrap">{`1 ${tokenCurrency} = ${pricePerToken} ${currency}`}</span>
          </Box>
          <Box mt={1.25} className="c-flex-between c-flex-items-center">
            <span className="c-text-gray c-font-14-20">Min/Max allocation:</span>
            <span className="c-font-14-20 c-nowrap">{minMaxAllocation} {currency}</span>
          </Box>
          {!!availableAllocation && wallet.isConnected && isFormEditable && (
            <Box mt={1.25} className="c-flex-between c-flex-items-center">
              <span className="c-text-gray c-font-14-20">Available allocation:</span>
              <span className="c-font-14-20 c-nowrap">{addNumberSeparator(availableAllocation)} {currency}</span>
            </Box>
          )}
          <>
            <Box mt={3.75} className="c-flex-between">
              <span className="c-font-14-20">{addNumberSeparator(collected)} / {hardcap}</span>
              <span className="c-font-14-20">{progress}</span>
            </Box>
            <Box mt={0.5} className="c-progress-bar">
              <div className="c-progress" style={{ width: progress }} />
            </Box>
          </>
          {wallet.isConnected && isFormEditable &&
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
                  inputRef={tokenInput}
                  onValueChange={onTokenChange(currencyInput, tokenError)}
                />
                {isNFT &&
                  <Box mt={0.5} className="c-font-14-20 c-text-error" ref={tokenError}/>
                }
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
                  inputRef={currencyInput}
                  onValueChange={onCurrencyChange(tokenInput, currencyError)}
                />
                {!isNFT &&
                  <Box mt={0.5} className="c-font-14-20 c-text-error" ref={currencyError}/>
                }
              </Box>
            </>
          }
          <Box mt={2.5}>
            <Button
              className="c-full-width"
              type="primary"
              loading={status === 'pending'}
              disabled={(checkSaleUnavailability || isStickyMenuInvalid || !availableAllocation) && status === 'fulfilled'}
              onClick={onClick(error)}
            >
              {buttonName}
            </Button>
            <Box mt={0.5} className="c-font-14-20 c-text-error" ref={error}/>
          </Box>
        </Box>
      </div>
    </div>
  );
}

export default StickyMenu;
