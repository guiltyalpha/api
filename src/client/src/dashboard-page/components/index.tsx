import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import classnames from 'classnames';
import { Box } from '@mui/material';

import { LoggerService } from '@core/services';
import { RootState } from '@base/store/store';
import { updatePageLoaded, fetchWalletData } from '@store/reducers';

import { Allocations } from './allocations';
import { Applications } from './applications';

import { ConnectWallet } from './connect-wallet';

import st from './dashboard.module.css'

export const Dashboard = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const wallet = useSelector((state: RootState) => state.wallet);

  const [walletLoaded, setWalletLoaded] = useState<boolean>(true);

  const connectWallet = async () => {
    if (componentMounted.current) {
      setWalletLoaded(false);
    }

    try {
      await dispatch(fetchWalletData());
    } catch (err: any) {
      LoggerService.error('Error during connecting wallet', err);
    } finally {
      if (componentMounted.current) {
        setWalletLoaded(true);
      }
    }
  };

  useEffect(() => {
    dispatch(updatePageLoaded(true));

    return () => {
      componentMounted.current = false;
    };
  }, []);

  return (
    <>
      { !wallet.isConnected ? (
        <ConnectWallet
          connectWallet={ connectWallet }
          loading={ walletLoaded }
        />
      ) : (
        <Box
          className={ classnames(st.wrapper, 'c-wrap') }
          my={ 10 }
        >
          <Applications />

          {/* <Box
            mt={ 10 }
          >
            <Allocations />
          </Box> */}
        </Box>
      ) }
    </>
  );
};
