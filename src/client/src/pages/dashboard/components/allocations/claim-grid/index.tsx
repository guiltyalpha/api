import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useSelector } from 'react-redux';
import { Box, CircularProgress, Grid } from '@mui/material';
import classnames from 'classnames';

import { RootState } from '@store/store';
import { Network } from '@models';
import { DateService, HelperService, WalletService, LoggerService } from '@services';
import { Card, Link } from '@components';

import { Allocation, ButtonRenamingData } from '../../../models';

import { ClaimButton } from './claim-button';

import st from './claim-grid.module.css';

type Props = {
  list: Allocation[]
  chainId: number
  projectAbi: any
  network: Network
  onSuccess: () => void
}

export const ClaimGrid = ({
  list,
  chainId,
  projectAbi,
  network,
  onSuccess,
}: Props) => {
  const defaultButtonName = 'Claim Tokens';

  const wallet = useSelector((state: RootState) => state.wallet);

  const [isSameNetwork, setIsSameNetwork] = useState<boolean>();
  const [loading, setLoading] = useState<boolean>(false);
  const [saleInProgress, setSaleInProgress] = useState<string>();
  const [ButtonRenamingData, setButtonRenamingData] = useState<ButtonRenamingData>({ name: defaultButtonName, saleId: null });

  const onSwitchNetworkClick = () => {
    setLoading(true);

    WalletService.checkNetwork(chainId, wallet.network.chainId)
      .then((state: string) => {
        setIsSameNetwork(state !== 'rejected');
        setLoading(false);
      })
      .catch((err: any) => {
        LoggerService.error('Error during switching network', err);
        setLoading(false);
      });
  };

  const resetButtonName = (saleId: string) => {
    setTimeout(() => {
      setButtonRenamingData({ name: defaultButtonName, saleId });
    }, 5000);
  };

  const onClaimed = async (allocation: Allocation) => {
    const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 97);
    const signer = provider.getSigner(address);
    const contract = new ethers.Contract(allocation.projectAddress, projectAbi, signer);

    setSaleInProgress(allocation.saleId);

    try {
      const revertedTransactionCode = 0;
      const claimData = await contract.claim(allocation.saleId.toString());
      const claimState = await provider.waitForTransaction(claimData.hash);

      if (claimState.status === revertedTransactionCode) {
        requestFailed(allocation.saleId);
        return;
      }

      setSaleInProgress(null);
      setButtonRenamingData({ name: 'Success', saleId: allocation.saleId });
      resetButtonName(allocation.saleId);

      onSuccess();
    } catch (err: any) {
      LoggerService.error('Error during claiming', err);
      requestFailed(allocation.saleId, err);
    }
  };

  function requestFailed(saleId: string, error?: any) {
    setSaleInProgress(null);
    const userRejectedCode = 4001;

    if (error?.code === userRejectedCode) {
      setButtonRenamingData({ name: 'Rejected', saleId });
    } else {
      setButtonRenamingData({ name: 'Failed', saleId });
    }

    resetButtonName(saleId);
  }

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    provider.on('network', (newNetwork) => {
      setIsSameNetwork(newNetwork && newNetwork.chainId === chainId);
    });

    return function cleanup() {
      provider.off('network');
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
                info={ isSameNetwork ? (
                  <Box
                    mt={ 2 }
                  >
                    <ClaimButton
                      allocation={ allocation }
                      type="primary"
                      className="c-full-width"
                      buttonRenamingData={ ButtonRenamingData }
                      saleInProgress={ saleInProgress }
                      onClick={ onClaimed }
                    />
                  </Box>
                ) : (
                  loading ? (
                    <div className="c-flex-center c-full-width">
                      <CircularProgress color="inherit" />
                    </div>
                  ) : (
                    <Box
                      className="c-text-center c-full-width c-font-16-22 c-font-color-2 c-font-family-1 c-fw-500"
                      mt={ 2.25 }
                    >
                      <Link
                        className="c-pointer"
                        style={ { color: 'var(--text-color-3)' } }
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
                  <div className="c-flex-between">
                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">Available now:</p>

                    <div className={ classnames(st.decor, 'c-font-family-1') }></div>

                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">{ HelperService.addNumberSeparator(HelperService.roundDown(allocation.availableClaim, 2)) } { allocation.isNft ? 'NFT' : allocation.tokenSymbol }</p>
                  </div>

                  <Box
                    className="c-flex-between"
                    mt={ .25 }
                  >
                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">Claimed:</p>

                    <div className={ classnames(st.decor, 'c-font-family-1') }></div>

                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">{ HelperService.addNumberSeparator(HelperService.roundDown(allocation.claimedAllocation, 2)) } / { HelperService.addNumberSeparator(HelperService.roundDown(allocation.boughtAllocation, 2)) } { allocation.isNft ? 'NFT' : allocation.tokenSymbol }</p>
                  </Box>

                  <Box
                    className="c-flex-between"
                    mt={ .25 }
                  >
                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">Next claim:</p>

                    <div className={ classnames(st.decor, 'c-font-family-1') }></div>

                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">{ DateService.formatDateAndTime(allocation.nextClaimDate) } UTC</p>
                  </Box>

                  <Box
                    className="c-flex-between"
                    mt={ .25 }
                  >
                    <div className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">Price:</div>

                    <div className={ classnames(st.decor, 'c-font-family-1') }></div>

                    <p className="c-font-14-19 c-fw-400 c-font-color-2 c-font-family-1">1 { allocation.isNft ? 'NFT' : allocation.tokenSymbol } = { allocation.pricePerToken } { allocation.projectCurrency }</p>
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
