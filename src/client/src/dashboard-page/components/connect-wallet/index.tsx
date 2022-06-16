import React from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';

import { RootState } from '@store/store';
import { Button } from '@shared/components';
import { Decor } from '@core/components';

import st from './connect-wallet.module.css';

type Props = {
  loading: boolean
  connectWallet: () => void
}

export const ConnectWallet = ({
  loading,
  connectWallet
}: Props) => {
  const app = useSelector((state: RootState) => state.app);

  return (
    <section className={ st.wrapper }>
      <div className={ st.content }>
        <Box
          className="c-font-36-42 c-sm-font-40-48 c-md-font-48-56 c-font-family-1 c-font-color"
          component="h1"
          sx={ { fontWeight: 500 } }
        >
          Please, connect wallet
        </Box>

        <Box
          className="c-font-20-28 c-font-family-2 c-font-color"
          component="p"
          mt={ 2 }
          mb={ 5 }
        >
          Connect your wallet and start participating in sales
        </Box>

        <Button
          type="primary"
          loading={ !loading }
          onClick={ connectWallet }
        >Connect Wallet</Button>
      </div>

      { app.theme === 'dark' && <Decor icon /> }
    </section>
  );
}
