import React from 'react';
import { Box } from '@mui/material';

import { Button } from '@shared/components';
import { HelperService } from '@shared/services';
import { useDispatch } from 'react-redux';
import { fetchWalletData } from '@store/reducers/wallet';

function ConnectWallet() {
  const isSmall = HelperService.isSmallBP()();

  const dispatch = useDispatch();

  const onConnect = async () => {
    await dispatch(fetchWalletData());
  };

  return (
    <section className="c-sm-container">
      <Box className="c-font-48-51" mt={isSmall ? 17.5 : 28.25}>
        Please, connect wallet
      </Box>
      <Box className="c-font-20-28" mt={2}>
        Connect your wallet and start participating in sales
      </Box>
      <Box mt={4} mb={isSmall ? 7.5 : 28.25}>
        <Button type="primary" onClick={onConnect}>Connect Wallet</Button>
      </Box>
    </section>
  );
}

export default ConnectWallet;
