import React, {useEffect, useState} from 'react';
import {Box, Menu, MenuItem} from "@mui/material";
import * as ethers from "ethers";

import {Button, Icon} from "@shared/components";
import {BigNumber} from "@ethersproject/bignumber";
import {createTheme, ThemeProvider} from "@mui/material/styles";

function Wallet() {
  const [shortAddress, setShortAddress] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);
  let timer: NodeJS.Timer;

  const theme = createTheme({
    components: {
      MuiMenuItem: {
        styleOverrides: {
          root: {
            margin: '0 8px',
            padding: '12px 16px',
          },
        },
      },
    },
  });

  useEffect(() => {
    // @ts-ignore
    const ethereum: any = window['ethereum'];
    if (!ethereum) return;
    handleNetworkChange(ethereum)
    handleWalletChange(ethereum);

  }, [])

  useEffect(() => {
    return function cleanup() {
      clearInterval(timer);
    };
  });

  const handleClick = () => {
    setAnchorEl(document.querySelector('#connect-wallet-btn'));
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getWalletData = async () => {
    // @ts-ignore
    const ethereum: any = window['ethereum'];
    if (!ethereum) return;

    if (timer) {
      clearInterval(timer);
    }

    const [account] = await ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.providers.Web3Provider(ethereum);

    const accountBalance: BigNumber = await provider.getBalance(account);
    const formatBalance = ethers.utils.formatUnits(accountBalance)

    const signer = provider.getSigner();
    const address = await signer.getAddress();

    if (address) {
      setShortAddress(getShortAddress(address));
      setIsConnected(true);

      console.log('Balance: ' + formatBalance);
      timer = setInterval(() => {
        console.log('Balance: ' + formatBalance);
      }, 6000);
    }
  }

  const disconnect = () => {
    setShortAddress('')
    setIsConnected(false);
    handleClose();
    clearInterval(timer);
  }

  const getShortAddress = (address: string) => {
    return `${address.substring(0, 5)}...${address.substring(address.length - 3)}`
  }

  const handleNetworkChange = (ethereum: any) => {
    const provider = new ethers.providers.Web3Provider(ethereum, "any");
    provider.on("network", (_, oldNetwork) => {
      if (oldNetwork) {
        getWalletData();
      }
    });
  }

  const handleWalletChange = (ethereum: any) => {
    ethereum.on('accountsChanged', function () {
      getWalletData();
    });
  }

  return (
    <ThemeProvider theme={theme}>
      {!isConnected && <Button type="primary" size="small" onClick={getWalletData}>Connect</Button>}
      {isConnected && <>
        <Button id="connect-wallet-btn" type="secondary" variant="outlined" size="small" onClick={handleClick}>
          <Box className="c-flex-items-center">
            <Box className="c-font-16-22" mr={2}>{shortAddress}</Box>
            {!anchorEl && <Icon name="dropdown-up" size="12"/>}
            {!!anchorEl && <Icon name="dropdown-down" size="12"/>}
          </Box>
        </Button>

        <Menu
          anchorEl={anchorEl}
          open={!!anchorEl}
          onClose={handleClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <MenuItem className="c-flex-between c-menu-item" style={{opacity: 1}} disabled={true} onClick={handleClose}>
            <Box className="c-flex-items-center" mr={4.5}>
              <Icon name="wallet" size="20" />
              <Box ml={0.5}>My wallet</Box>
            </Box>
            <Box>{shortAddress}</Box>
          </MenuItem>
          <MenuItem className="c-menu-item" onClick={disconnect}>
            <Box className="c-flex-items-center" mr={4.5}>
              <Icon name="exit" size="20" />
              <Box ml={0.5}>Disconnect</Box>
            </Box>
          </MenuItem>
        </Menu>
      </>}
    </ThemeProvider>
  );
}

export default Wallet;
