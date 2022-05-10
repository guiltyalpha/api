import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { Card, Link } from '@shared/components';
import { Box, CircularProgress, Grid } from '@mui/material';

import { LoggerService } from '@core/services';
import { Allocation, Network } from '@base/dashboard-page/models';
import { ClaimButton, Placeholder } from '@base/dashboard-page/components';
import { DateService, WalletService } from '@shared/services';
import { useSelector } from 'react-redux';
import { RootState } from '@store/store';

function ClaimGrid(props: { list: Array<Allocation>, chainId: number, projectAbi: any, network: Network }) {
  const defaultButtonNAme = 'Claim Tokens';

  const wallet = useSelector((state: RootState) => state.wallet);

  const [isSameNetwork, setIsSameNetwork] = useState<boolean>();
  const [loading, setLoading] = useState<boolean>(false);
  const [claimInProgress, setClaimInProgress] = useState<boolean>(false);
  const [buttonName, setButtonName] = useState<string>(defaultButtonNAme);

  const onSwitchNetworkClick = () => {
    setLoading(true);
    WalletService.checkNetwork(props.chainId, wallet.network.chainId)
      .then((state: string) => {
        setIsSameNetwork(state !== 'rejected');
        setLoading(false);
      })
      .catch((err: any) => {
        LoggerService.warn('Error during switching network', err);
        setLoading(false);
      });
  };

  const resetButtonName = () => {
    setTimeout(() => {
      setButtonName(defaultButtonNAme);
    }, 5000);
  };

  const onClaimed = (allocation: Allocation) => {
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(allocation.projectAddress, props.projectAbi, signer);

    setClaimInProgress(true);
    contract.claim(allocation.availableClaim.toString())
      .then(() => {
        setButtonName('Success');
        setClaimInProgress(false);
        resetButtonName();
      })
      .catch((err: any) => {
        LoggerService.warn('Error during claiming', err);
        setButtonName('Failed');
        setClaimInProgress(false);
        resetButtonName();
      });
  };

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
              columnSpacing={{ xs: 1, md: 3 }}
              alignItems="stretch"
        >
          {props.list.map((allocation: Allocation) => (
            <Grid item xl={3} lg={4} sm={6} xs={12} key={allocation.saleId} mt={3}>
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
                        buttonName={buttonName}
                        loading={claimInProgress}
                        onClick={onClaimed}
                      />
                    )
                    : (
                      loading
                        ? <div className="c-flex-center c-full-width"><CircularProgress color="inherit" /></div>
                        : (
                          <div className="c-text-center c-full-width">
                            <Link className="c-pointer" style={{ color: '#222222' }} underline="always" onClick={() => onSwitchNetworkClick()}> Switch the wallet network </Link>
                            <div> to see the full stats </div>
                          </div>
                        )
                    )
                }
              >
                <div className="c-full-width">
                  <div className="c-flex-between">
                    <div className="c-font-16-22 c-font-bold">Available now:</div>
                    <div className="c-font-16-22">{allocation.availableClaim} {allocation.tokenSymbol}</div>
                  </div>
                  <Box className="c-flex-between" mt={1.25}>
                    <div className="c-font-16-22 c-font-bold">Claimed:</div>
                    <div className="c-font-16-22">{allocation.claimedAllocation} {allocation.tokenSymbol}</div>
                  </Box>
                  <Box className="c-flex-between" mt={1.25}>
                    <div className="c-font-16-22 c-font-bold">Total:</div>
                    <div className="c-font-16-22">{allocation.boughtAllocation} {allocation.tokenSymbol}</div>
                  </Box>
                  <Box className="c-flex-between" mt={1.25}>
                    <div className="c-font-16-22 c-font-bold">Next claim:</div>
                    <div className="c-font-16-22">{DateService.formatDateAndTime(allocation.nextClaimDate)} UTC</div>
                  </Box>
                  <Box className="c-flex-between" mt={1.25}>
                    <div className="c-font-16-22 c-font-bold">Price:</div>
                    <div className="c-font-16-22">1 {allocation.tokenSymbol} = {allocation.pricePerToken} {allocation.projectCurrency}</div>
                  </Box>
                </div>
              </Card>
            </Grid>
          ))}
        </Grid>
      }
      {!props.list?.length &&
        <Placeholder>
          <>
            <Box mt={27.5} >You don&#39;t have any</Box>
            <div>completed projects yet</div>
          </>
        </Placeholder>
      }
    </>
  );
}

export default ClaimGrid;
