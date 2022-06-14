import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useSelector } from 'react-redux';
import { Box, CircularProgress, Grid } from '@mui/material';

import { Card, Link } from '@shared/components';
import { LoggerService } from '@core/services';
import { Allocation, ButtonRenamingData } from '@base/dashboard-page/models';
import { ClaimButton, Placeholder } from '@base/dashboard-page/components';
import { DateService, HelperService, WalletService } from '@shared/services';
import { RootState } from '@store/store';
import { Network } from '@shared/models';

function ClaimGrid(props: { list: Array<Allocation>, title: string, chainId: number, projectAbi: any, network: Network, onSuccess: () => void }) {
  const defaultButtonName = 'Claim Tokens';

  const wallet = useSelector((state: RootState) => state.wallet);

  const [isSameNetwork, setIsSameNetwork] = useState<boolean>();
  const [loading, setLoading] = useState<boolean>(false);
  const [saleInProgress, setSaleInProgress] = useState<string>();
  const [ButtonRenamingData, setButtonRenamingData] = useState<ButtonRenamingData>({ name: defaultButtonName, saleId: null });

  const onSwitchNetworkClick = () => {
    setLoading(true);
    WalletService.checkNetwork(props.chainId, wallet.network.chainId)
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
    const contract = new ethers.Contract(allocation.projectAddress, props.projectAbi, signer);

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

      props.onSuccess();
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
      setIsSameNetwork(newNetwork && newNetwork.chainId === props.chainId);
    });

    return function cleanup() {
      provider.off('network');
    };
  }, []);

  return (
    <>
      {!!props.list?.length &&
        <Grid container
          className="c-sm-container"
          columnSpacing={ { xs: 1, md: 3 } }
          alignItems="stretch"
        >
          { props.list.map((allocation: Allocation) => (
            <Grid
              item
              mt={ 3 }
              xs={ 12 }
              sm={ 6 }
              md={ 4 }
              key={ allocation.saleId }
            >
              <Card
                status="Sale Ended"
                network={props.network}
                imgUrl={allocation.previewImage}
                imgAlt="project image"
                title={allocation.projectName}
                info={
                  isSameNetwork
                    ? (
                      <ClaimButton
                        allocation={allocation}
                        type="primary"
                        className="c-full-width"
                        buttonRenamingData={ButtonRenamingData}
                        saleInProgress={saleInProgress}
                        onClick={onClaimed}
                      />
                    )
                    : (
                      loading
                        ? <div className="c-flex-center c-full-width"><CircularProgress color="inherit" /></div>
                        : (
                          <div className="c-text-center c-full-width">
                            <Link className="c-pointer" style={{ color: '#222222' }} underline="always" onClick={() => onSwitchNetworkClick()}> Switch the wallet network </Link>

                            <div>to check the ability to claim</div>
                          </div>
                        )
                    )
                }
              >
                <div className="c-full-width">
                  <div className="c-flex-between">
                    <div className="c-font-16-22 c-font-bold">Available now:</div>
                    <div className="c-font-16-22">{ HelperService.addNumberSeparator(HelperService.roundDown(allocation.availableClaim, 2)) } { allocation.isNft ? 'NFT' : allocation.tokenSymbol }</div>
                  </div>

                  <Box
                    className="c-flex-between"
                    mt={ 1.25 }
                  >
                    <div className="c-font-16-22 c-font-bold">Claimed:</div>
                    <div className="c-font-16-22">{ HelperService.addNumberSeparator(HelperService.roundDown(allocation.claimedAllocation, 2)) } / { HelperService.addNumberSeparator(HelperService.roundDown(allocation.boughtAllocation, 2)) } { allocation.isNft ? 'NFT' : allocation.tokenSymbol }</div>
                  </Box>

                  <Box
                    className="c-flex-between"
                    mt={ 1.25 }
                  >
                    <div className="c-font-16-22 c-font-bold">Next claim:</div>
                    <div className="c-font-16-22">{ DateService.formatDateAndTime(allocation.nextClaimDate) } UTC</div>
                  </Box>

                  <Box
                    className="c-flex-between"
                    mt={ 1.25 }
                  >
                    <div className="c-font-16-22 c-font-bold">Price:</div>
                    <div className="c-font-16-22">1 { allocation.isNft ? 'NFT' : allocation.tokenSymbol } = { allocation.pricePerToken } { allocation.projectCurrency }</div>
                  </Box>
                </div>
              </Card>
            </Grid>
          ))}
        </Grid>
      }

      { !props.list?.length &&
        <Placeholder>
          <>
            <Box mt={ 27.5 }>You don&#39;t have any</Box>

            <div>{ props.title } projects yet</div>
          </>
        </Placeholder>
      }
    </>
  );
}

export default ClaimGrid;
