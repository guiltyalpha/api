import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import * as ethers from 'ethers';

import './Project.scss';
import { GetProject } from '@common/interfaces';
import { Button, Link, SocialMedia } from '@shared/components';
import { ProjectStatusService } from '@home-page/services';
import { DateService, HelperService, WalletService } from '@shared/services';
import { StickyMenu, Markdown } from '@base/project-page/components';
import { ProjectService } from '@base/project-page/services';
import { RootState } from '@store/store';
import { fetchWalletData } from '@store/reducers/wallet';
import { NumberFormatValues } from 'react-number-format';
import { BigNumber } from '@ethersproject/bignumber';
import { NetworkData } from '@shared/models';

function Project() {
  const { id } = useParams();

  const rinkebyProvider = new ethers.providers.JsonRpcProvider('https://rinkeby.infura.io/v3/77321eedbb29440b9cd635a81399e0e7');

  const wallet = useSelector((state: RootState) => state.wallet);
  const dispatch = useDispatch();

  const [project, setProject] = useState<GetProject>();
  const [abi, setAbi] = useState<any>();
  const [tokenAmount, setTokenAmount] = useState<number>();
  const [markdownData, setMarkdownData] = useState<{ md: string, bucket: string }>();
  const [status, setStatus] = useState<string>('');
  const [collected, setCollected] = useState<number>(0);
  const [availableAllocation, setAvailableAllocation] = useState<number>(0);
  const [isStickyMenuInvalid, setIsStickyMenuInvalid] = useState<boolean>(false);
  const [submitButtonName, setSubmitButtonName] = useState<string>('Connect Wallet');
  const [isError, setIsError] = useState<boolean>(false);

  const isSmall = HelperService.isSmallBP();

  const parseMd = (text: string): string => {
    try {
      return JSON.parse(text);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Error during parsing JSON', e);
    }
    return text;
  };

  const getProject = (id: string) => {
    ProjectService.getAbi()
      .then((abi) => {
        console.log(abi);
        setAbi(abi);
      });

    ProjectService.getProject(id)
      .then((data: GetProject) => {
        //TODO Need to add smart contract logic
        setAvailableAllocation((+data.maxAllocation));
        //TODO Need to add smart contract logic
        setCollected(1000);

        setMarkdownData({
          md: parseMd(data.projectDescription),
          bucket: data.bucket,
        });
        setProject(data);
        setStatus(ProjectStatusService.getProjectStatus({
          subscribeStartAt: data.subscribeStartAt,
          subscribeEndAt: data.subscribeEndAt,
          projectStartAt: data.projectStartAt,
          projectEndAt: data.projectEndAt,
        }));
      })
      .catch((error) => {
        if (error?.data?.success === false) {
          setIsError(true);
        }
      });
  };

  const getSaleDate = (projectStartAt: Date | string | null, projectEndAt: Date | string | null): string => {
    if (!projectStartAt || !projectEndAt) return '';

    const projectStartAtDate = new Date(projectStartAt);
    const projectEndAtDate = new Date(projectEndAt);
    const isTheSameDate = projectStartAtDate.getUTCDate() === projectEndAtDate.getUTCDate()
      && projectStartAtDate.getUTCMonth() === projectEndAtDate.getUTCMonth()
      && projectStartAtDate.getUTCFullYear() === projectEndAtDate.getUTCFullYear();

    return isTheSameDate ?
      `${DateService.formatDateAndTime(projectStartAtDate)} - ${DateService.formatTime(projectEndAtDate)}` :
      `${DateService.formatDateAndTime(projectStartAtDate)} - ${DateService.formatDateAndTime(projectEndAtDate)}`;
  };

  const addNumberSeparator = (data: number | string | null): string | null => {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;

    return n.toLocaleString('en-US');
  };

  const getProgressStatus = () => {
    return project && project.hardcap ? Math.round((collected / project.hardcap) * 100) : 0;
  };

  const isSaleUnavailable = (): boolean => {
    return project?.projectStartAt && project.projectEndAt
      ? (new Date(project.projectStartAt) > new Date() || new Date() > new Date(project.projectEndAt))
      : true;
  };

  const continuePurchasing = () => {
    console.log('Buy clicked');
    ProjectService.postGetSignature(1, { wallet: wallet.address, amount: 2 })
      .then((signature) => {
        const provider = new ethers.providers.Web3Provider(WalletService.ethereum);

        provider.sendTransaction(signature).then((r) => {
          console.log('sendTransaction result', r);
        });
        console.log(signature);
      });
  };

  const checkNetwork = (chainId?: number) => {
    const id = chainId || project?.chainId;

    if (id && id !== wallet.network.chainId) {
      WalletService.switchNetwork(project.chainId)
        .then(() => {
          continuePurchasing();
        })
        .catch((data: any) => {
          console.warn(data);
        });
    }
  };

  const onBuy = async (errorTag: React.RefObject<HTMLElement>) => {
    if (isSaleUnavailable() || collected === project.hardcap) {
      setIsStickyMenuInvalid(true);
      setSubmitButtonName('Sale Ended');

      if (errorTag?.current) {
        errorTag.current.textContent = 'Goal of pre-sale has been reached';
      }
    }

    const provider = new ethers.providers.JsonRpcProvider('https://rinkeby.infura.io/v3/77321eedbb29440b9cd635a81399e0e7');
    const network = await provider.getNetwork();

    checkNetwork(network.chainId);
    continuePurchasing();
  };

  const connectWallet = async () => {
    dispatch(fetchWalletData());
    if (isSaleUnavailable() || collected === project.hardcap) {
      setIsStickyMenuInvalid(true);
      setSubmitButtonName('Sale Ended');
    } else {
      setSubmitButtonName('Buy Now');
    }

    const contract = new ethers.Contract('0x924529cEdA2ecf47B35f8201367b2bE90318fe22', abi, rinkebyProvider);
    const network = await rinkebyProvider.getNetwork();

    const [account] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
    const providerEth = new ethers.providers.Web3Provider(WalletService.ethereum);
    const { chainId } = await providerEth.getNetwork();

    if (network.chainId && network.chainId !== chainId) {
      await WalletService.switchNetwork(network.chainId);
    }

    contract.getTokenSaleInfo(1).then((d: any) => {
      console.log(d);
    });
    contract.getTokenSaleParticipantInfo(1, account).then((d: any) => {
      console.log(d);
    });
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

    if (project.minAllocation && value < +project.minAllocation) {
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

    if (project.minAllocation && value < +project.minAllocation) {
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
      const value = project?.pricePerToken ? project.pricePerToken * floatValue : 0;

      setTokenAmount(data.floatValue);
      inputChangeAndValidate(input, value, errorTag, validate(data.floatValue, value));
    };
  };

  const onCurrencyChange = (input: React.RefObject<HTMLInputElement>, errorTag: React.RefObject<HTMLElement>) => {
    return (data: NumberFormatValues) => {
      const { floatValue = 0 } = data;
      const value = project?.pricePerToken ? floatValue / project.pricePerToken : 0;

      inputChangeAndValidate(input, value, errorTag, validateCurrency(data.floatValue));
    };
  };

  useEffect(() => {
    id ? getProject(id) : setIsError(true);
  }, []);

  return (
    <>
      {isError && <Navigate to="/404" />}
      {project && project.showStickyMenu &&
        <StickyMenu
          saleDate={`${getSaleDate(project.projectStartAt, project.projectEndAt)} UTC`}
          minMaxAllocation={`${addNumberSeparator(project.minAllocation)} / ${addNumberSeparator(project.maxAllocation)}`}
          availableAllocation={`${addNumberSeparator(availableAllocation)}`}
          tokenSymbol={project.tokenSymbol}
          tokenAvatar={project.tokenAvatar}
          hardcap={`${addNumberSeparator(project.hardcap)}`}
          collected={`${addNumberSeparator(collected)}`}
          currency={project.projectCurrency}
          progress={`${getProgressStatus()}%`}
          pricePerToken={`${addNumberSeparator(project.pricePerToken)}`}
          status={wallet.status}
          isNFT={project.isNFT}
          showInputs={wallet.isConnected && !isSaleUnavailable() && collected !== project.hardcap}
          buttonName={submitButtonName}
          disabled={isSaleUnavailable() || isStickyMenuInvalid || !availableAllocation}
          onButtonClick={onClick}
          onTokenChange={onTokenChange}
          onCurrencyChange={onCurrencyChange}
        />
      }
      <div className="c-project" style={{ backgroundImage: `url(${project?.backgroundImage})` }}>
        <div className="c-project-tint c-flex-column">
          <Box
            className={ `c-project-container ${project?.showStickyMenu && 'c-project-sticky-menu-container'}` }
            mt={isSmall ? 16.25 : 27.5}
          >
            {status &&
              <div className={`c-project-status c-font-14-20 c-font-bold c-status-${ProjectStatusService.transformStatus(status)}`}>
                {status}
              </div>
            }
            <Box className="c-project-info" pb={isSmall ? 15 : 28}>
              <Box mt={isSmall ? 2 : 3}>
                <h3 className="c-font-48-51 c-sm-font-36-42">{project?.projectName}</h3>
              </Box>
              <Box mt={2}>
                <p className="c-font-20-28 c-sm-font-16-22">{project?.shortDescription}</p>
              </Box>
              <Box mt={5}>
                <SocialMedia
                  size="24"
                  color="white"
                  align="left"
                  telegram={project?.media?.telegram || 'hidden'}
                  discord={project?.media?.discord || 'hidden'}
                  instagram={project?.media?.instagram || 'hidden'}
                  twitter={project?.media?.twitter || 'hidden'}
                  web={project?.media?.projectSite || 'hidden'} />
              </Box>
              <Box mt={5}>
                {project?.participateButton && <Link href={project.participateButton} target="_blank" rel="noreferrer" underline="none">
                  <Button type="secondary">Buy Now</Button>
                </Link>}
              </Box>
            </Box>
          </Box>
        </div>
      </div>
      <div className="c-flex-column">
        <Box
          className={ `c-project-description c-project-container ${project?.showStickyMenu && 'c-project-sticky-menu-container'}` }
          mb={isSmall ? 1.25 : 5}
        >
          {markdownData && <Markdown bucket={markdownData.bucket}>{markdownData.md}</Markdown> }
          <Box mt={isSmall ? 2 : 3}>
            <SocialMedia
              color="black"
              align="left"
              size="24"
              telegram={project?.media?.telegram || 'hidden'}
              discord={project?.media?.discord || 'hidden'}
              instagram={project?.media?.instagram || 'hidden'}
              twitter={project?.media?.twitter || 'hidden'}
              web={project?.media?.projectSite || 'hidden'} />
          </Box>
          <Box mt={3}>
            {project?.participateButton &&
              <Link href={project.participateButton} target="_blank" rel="noreferrer" underline="none">
                <Button type="primary">Buy Now</Button>
              </Link>
            }
          </Box>
        </Box>
      </div>
    </>
  );
}

export default Project;
