import React, { useEffect, useState } from 'react';
import { Box, Menu, MenuItem } from '@mui/material';
import * as ethers from 'ethers';
import { useDispatch, useSelector } from 'react-redux';
import { createTheme, ThemeProvider } from '@mui/material/styles';

import { Button, Icon, Modal } from '@components';
import { RootState } from '@store/store';
import {
  resetAddress,
  fetchWalletData,
  updateMTMStatus,
  updateMTMInstallClickedStatus
} from '@store/reducers/wallet';
import { WalletService, eventEmitter } from '@services';
import { EVENTS } from '@services/EventEmitter';

import st from './wallet.module.css';

export const Wallet = () => {
  const wallet = useSelector((state: RootState) => state.wallet);
  const dispatch = useDispatch();

  const [anchorEl, setAnchorEl] = useState<Element | null>(null);

  const theme = createTheme({
    components: {
      MuiMenu: {
        styleOverrides: {
          root: {
            '& .MuiPaper-root': {
              marginTop: '1px',
              borderRadius: 0,
              boxShadow: '0px 12px 20px -5px rgba(0, 0, 0, 0.1), 0 0 0 1px #dddddd',
            },
          },
          list: {
            padding: 0,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            margin: '8px 8px',
            padding: '12px 16px',
            fontFamily: 'DM Sans, sans-serif',
            '&.Mui-disabled': {
              margin: '0',
              padding: '20px 24px',
            },
          },
        },
      },
    },
  });

  const getWalletBtnSelector = () => {
    return document.querySelector('#connect-wallet-btn');
  };

  const handleClick = () => {
    setAnchorEl(getWalletBtnSelector());
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const connect = async () => {
    await dispatch(fetchWalletData());
  };

  const onConnect = async () => {
    await connect();
    eventEmitter.dispatch(EVENTS.CONNECT_WALLET);
  };

  const disconnect = async () => {
    await dispatch(resetAddress());
    eventEmitter.dispatch(EVENTS.DISCONNECT_WALLET);
    handleClose();
  };

  const handleNetworkChange = (ethereum: any) => {
    const provider = new ethers.providers.Web3Provider(ethereum, 'any');

    provider.on('network', async (_, oldNetwork) => {
      // Need to improve this logic in future and remove getWalletBtnSelector call here
      if (oldNetwork && getWalletBtnSelector()) {
        await connect();
      }
    });
  };

  const handleWalletChange = (ethereum: any) => {
    ethereum.on('accountsChanged', async function () {
      // Need to improve this logic in future and remove getWalletBtnSelector call here
      if (getWalletBtnSelector()) {
        await connect();
      }
    });
  };

  const handleInstallMetamask = () => {
    if(!wallet.isMetamaskInstalledClicked) {
      dispatch(updateMTMInstallClickedStatus(true));

      return;
    }

    location.reload();
  };

  useEffect(() => {
    const ethereum: any = WalletService.ethereum;

    if (!ethereum) return;

    handleNetworkChange(ethereum);
    handleWalletChange(ethereum);
  }, []);

  return (
    <ThemeProvider theme={theme}>
      { !wallet.isConnected && (
        <Button
          type="primary"
          size="small"
          loading={ wallet.status === 'pending' }
          disabled={ wallet.status === 'pending' }
          onClick={ onConnect }
        >Connect Wallet</Button>
      ) }

      { wallet.isConnected && (
        <>
          <Button
            id="connect-wallet-btn"
            type="secondary"
            size="small"
            variant="outlined"
            onClick={ handleClick }
          >
            <Box className="c-flex-items-center">
              <Box
                className="c-font-16-20"
                mr={ 2 }
              >{ wallet.shortAddress }</Box>

              <Box
                sx={ { display: 'flex', alignItems: 'center', justifyContent: 'center' } }
                mx={ -.5 }
                my={ -.6 }
                style={ { transform: !!anchorEl ? 'rotate(180deg)' : null} }
              >
                <Icon
                  name="menu-select"
                  size="24"
                />
              </Box>
            </Box>
          </Button>

          <Menu
            anchorEl={ anchorEl }
            open={ !!anchorEl }
            onClose={ handleClose }
            anchorOrigin={ { vertical: 'bottom', horizontal: 'right' } }
            transformOrigin={ { vertical: 'top', horizontal: 'right' } }
          >
            <MenuItem
              className="c-flex-between"
              style={{ opacity: 1 }}
              divider={ true }
              disabled={ true }
            >
              <Box
                className="c-flex-items-center"
                mr={ 5 }
              >
                <Icon
                  name="wallet"
                  size="20"
                />

                <Box ml={ 1 }>My Wallet</Box>
              </Box>

              <Box>{ wallet.shortAddress }</Box>
            </MenuItem>

            <MenuItem onClick={ disconnect }>
              <Box
                className="c-flex-items-center"
                mr={ 5 }
              >
                <Icon
                  name="exit"
                  size="20"
                />

                <Box ml={ 1 }>Disconnect</Box>
              </Box>
            </MenuItem>
          </Menu>
        </>
      ) }

      <Modal
        isOpen={ !wallet.isMetamaskInstalled }
        handleClose={ () => dispatch(updateMTMStatus(true)) }
      >
        <section
          className={ st['metamask-wrapper'] }>
          <Icon name="metamask-logo" size="120"/>

          <Box
            className="c-font-20-28 c-text-center"
            component="p"
            mt={ 3.75 }
            mb={ 3 }
          >{ !wallet.isMetamaskInstalledClicked
            ? 'You need Metamask wallet to continue'
            : 'You need to reload the page to see the changes'
          }</Box>

          <Button
            type="primary"
            size="small"
            href={ !wallet.isMetamaskInstalledClicked ? "https://metamask.io/download/" : null }
            target="_blank"
            onClick={ handleInstallMetamask }
          >{ !wallet.isMetamaskInstalledClicked
            ? 'Install Metamask'
            : 'Reload Page'
          }</Button>
        </section>
      </Modal>
    </ThemeProvider>
  );
};
