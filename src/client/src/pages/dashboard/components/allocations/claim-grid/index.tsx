import React, { useEffect, useRef, useMemo, useState } from 'react';
import { ethers } from 'ethers';
import { useSelector } from 'react-redux';
import { Box, CircularProgress, Grid } from '@mui/material';

import { RootState } from '@store/store';
import { Network } from '@models';
import { DateService, HelperService, WalletService, LoggerService } from '@services';
import { Card, Link } from '@components';

import { DashboardService } from '@pages/dashboard/services';

import { Allocation, ButtonRenamingData, IStatusAllocation } from '@pages/dashboard/models';

import { ClaimButton } from './claim-button';

import st from './claim-grid.module.css';

type Props = {
  type: IStatusAllocation['type'];
  list: Allocation[];
  chainId: number;
  projectAbi: any;
  network: Network;
  onSuccess: () => void;
}

const defaultButtonName = 'Claim';
const revertedTransactionCode = 0;
const userRejectedCode = 4001;

export const ClaimGrid = ({
  type,
  list,
  chainId,
  projectAbi,
  network,
  onSuccess,
}: Props) => {
  const componentMounted = useRef(true);
  const wallet = useSelector((state: RootState) => state.wallet);

  const [isSameNetwork, setIsSameNetwork] = useState<boolean>();
  const [loading, setLoading] = useState<boolean>(false);
  const [saleInProgress, setSaleInProgress] = useState<string>();
  const [ButtonRenamingData, setButtonRenamingData] = useState<ButtonRenamingData>({ name: defaultButtonName, saleId: null });

  const isActiveTab = useMemo(() => (type === 'active'), [type]);

  const onSwitchNetworkClick = async () => {
    setLoading(true);

    try {
      const state = await WalletService.checkNetwork(chainId, wallet.network.chainId)
      setIsSameNetwork(state !== 'rejected');
      setLoading(false);
    } catch (error) {
      LoggerService.error('Error during switching network', error);
      setLoading(false);
    }
  };

  const resetButtonName = (saleId: string) => {
    setTimeout(() => {
      if(componentMounted.current) {
        setButtonRenamingData({ name: defaultButtonName, saleId });
      }
    }, 5000);
  };

  const onClaimed = async (allocation: Allocation) => {
    try {
      const [address] = await WalletService.getNetworkData();
      const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum, chainId);
      const signer = networkProvider.getSigner(address);
      const contract = new ethers.Contract(allocation.projectAddress, projectAbi, signer);

      if(componentMounted.current) {
        setSaleInProgress(allocation.saleId);
      }

      const claimData = await contract.claim(allocation.saleId.toString());
      const claimState = await networkProvider.waitForTransaction(claimData.hash);

      if (claimState.status === revertedTransactionCode) {
        requestFailed(allocation.saleId);

        return;
      }

      if(componentMounted.current) {
        setSaleInProgress(null);
        setButtonRenamingData({ name: 'Success', saleId: allocation.saleId });
      }

      resetButtonName(allocation.saleId);

      await DashboardService.updateClaimedAllocation({ saleId: +allocation.saleId, wallet: address });

      onSuccess();
    } catch (err: any) {
      LoggerService.error('Error during claiming', err);
      requestFailed(allocation.saleId, err);
    }
  };

  const requestFailed = (saleId: string, error?: any) => {
    if(componentMounted.current) {
      setSaleInProgress(null);
    }

    if (error?.code === userRejectedCode) {
      setButtonRenamingData({ name: 'Rejected', saleId });
    } else {
      setButtonRenamingData({ name: 'Failed', saleId });
    }

    resetButtonName(saleId);
  }

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    networkProvider.on('network', (newNetwork) => {
      setIsSameNetwork(newNetwork && newNetwork.chainId === chainId);
    });

    return () => {
      componentMounted.current = false;
      networkProvider.off('network');
    };
  }, []);

  return (
    <>
      {!!list?.length &&
        <Grid container
          className="c-sm-container"
          columnSpacing={ { xs: 1, md: 3 } }
          alignItems="stretch"
        >
          { list.map((allocation: Allocation) => (
            <Grid
              item
              mt={ 3 }
              xs={ 12 }
              sm={ 6 }
              md={ 4 }
              key={ allocation.saleId }
            >
              <Card
                network={ network }
                imgUrl={ allocation.previewImage }
                imgAlt="project image"
                title={ allocation.projectName }
                info={
                  isSameNetwork ? (
                    isActiveTab && (
                      <Box
                        mt={ 2 }
                      >
                        <ClaimButton
                          allocation={ allocation }
                          className="c-full-width"
                          buttonRenamingData={ ButtonRenamingData }
                          saleInProgress={ saleInProgress }
                          onClick={ onClaimed }
                        />
                      </Box>
                    )
                ) : (
                  loading ? (
                    <div className="c-flex-center c-full-width">
                      <CircularProgress color="inherit" />
                    </div>
                  ) : (
                    <Box
                      className="c-text-center c-full-width c-font-16-22 c-font-color-2 c-fw-500"
                      mt={ 2.25 }
                    >
                      <Link
                        className="c-pointer"
                        style={ { color: 'var(--text-color-2)' } }
                        underline="always"
                        onClick={ () => onSwitchNetworkClick() }
                      >Switch the wallet network</Link>

                      <p>to check the ability to claim</p>
                    </Box>
                  )
                ) }
              >
                <Box
                  mt={ 2 }
                >
                  {isActiveTab &&
                    <div className="c-flex-between">
                      <p className="c-font-14-19 c-fw-400 c-font-color-2">Available now:</p>

                      <div className={ st.decor } />

                      <p className="c-font-14-19 c-fw-400 c-font-color-2">{ HelperService.addNumberSeparator(HelperService.roundDown(allocation.availableClaim, 2)) } { allocation.isNFT ? 'NFT' : allocation.tokenSymbol }</p>
                    </div>
                  }

                  <Box
                    className="c-flex-between"
                    mt={ .25 }
                  >
                    <p className="c-font-14-19 c-fw-400 c-font-color-2">Claimed:</p>

                    <div className={ st.decor } />

                    <p className="c-font-14-19 c-fw-400 c-font-color-2">{ HelperService.addNumberSeparator(HelperService.roundDown(allocation.claimedAllocation, 2)) } / { HelperService.addNumberSeparator(HelperService.roundDown(allocation.boughtAllocation, 2)) } { allocation.isNFT ? 'NFT' : allocation.tokenSymbol }</p>
                  </Box>

                  {isActiveTab && new Date() < new Date(allocation.nextClaimDate) &&
                    <Box
                      className="c-flex-between"
                      mt={ .25 }
                    >
                      <p className="c-font-14-19 c-fw-400 c-font-color-2">Next claim:</p>

                      <div className={ st.decor } />

                      <p className="c-font-14-19 c-fw-400 c-font-color-2">{ DateService.formatDateAndTime(allocation.nextClaimDate) } UTC</p>
                    </Box>
                  }

                  {!isActiveTab &&
                    <Box
                      className="c-flex-between"
                      mt={ .25 }
                    >
                      <p className="c-font-14-19 c-fw-400 c-font-color-2">Last claim:</p>

                      <div className={ st.decor } />

                      <p className="c-font-14-19 c-fw-400 c-font-color-2">{ DateService.formatDateAndTime(allocation.nextClaimDate) } UTC</p>
                    </Box>
                  }

                  <Box
                    className="c-flex-between"
                    mt={ .25 }
                  >
                    <div className="c-font-14-19 c-fw-400 c-font-color-2">Price:</div>

                    <div className={ st.decor } />

                    <p className="c-font-14-19 c-fw-400 c-font-color-2">1 { allocation.isNFT ? 'NFT' : allocation.tokenSymbol } = { allocation.pricePerToken } { allocation.projectCurrency }</p>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      }
    </>
  );
};
