import React from 'react';
import { Box } from '@mui/material';
import { useDispatch } from 'react-redux';

import { fetchWalletData } from '@store/reducers/wallet';
import { Button } from '@shared/components';
import { HelperService } from '@shared/services';
import { WalletData } from '@shared/models';
import { LoggerService } from '@core/services';

function ConnectWallet(props: { onWalletConnected: (data: WalletData) => void }) {
  const isSmall = HelperService.isSmallBP()();

  const dispatch = useDispatch();

  const onConnect = async () => {
    try {
      const { payload }: any = await dispatch(fetchWalletData());

      props.onWalletConnected(payload);
    } catch (err: any) {
      LoggerService.error('Error during connecting wallet', err);
    }
  };

  return (
    <section className="c-sm-container">
      <Box
        className="c-font-48-51 c-sm-font-36-42"
        mt={ isSmall ? 17.5 : 28.25 }
        sx={ {fontWeight: 700 } }
      >
        Please, connect wallet
      </Box>

      <Box
        className="c-font-20-28"
        mt={ 2 }
      >
        Connect your wallet and start participating in sales
      </Box>

      <Box
        mt={ 4 }
        mb={ isSmall ? 7.5 : 28.25 }
      >
        <Button
          type="primary"
          onClick={ onConnect }
        >Connect Wallet</Button>
      </Box>
    </section>
  );
}

export default ConnectWallet;
