import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import * as ethers from 'ethers';
import { useDispatch, useSelector } from 'react-redux';

import { Button, Icon, Modal, Menu } from '@components';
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

  const menuItems = [
    {
      id: 1,
      disabled: true,
      style: { opacity: 1 },
      render: () => (
        <>
          <Box
            className="c-flex-items-center c-font-16-22"
            mr={ 5 }
          >
            <Icon
              name="wallet"
              size="20"
            />

            <Box ml={ 1 }>My Wallet</Box>
          </Box>

          <Box>{ wallet.shortAddress }</Box>
        </>
      ),
    },
    {
      id: 2,
      render: () => (
        <>
          <Box
            className="c-flex-items-center c-font-16-22"
            mr={ 5 }
            onClick={ disconnect }
          >
            <Icon
              name="exit"
              size="20"
            />

            <Box ml={ 1 }>Disconnect</Box>
          </Box>
        </>
      )
    },
  ];

  useEffect(() => {
    const ethereum: any = WalletService.ethereum;

    if (!ethereum) return;

    handleNetworkChange(ethereum);
    handleWalletChange(ethereum);
  }, []);

  return (
    <>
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
            items={ menuItems }
            handleClose={ handleClose }
          />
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
    </>
  );
};
