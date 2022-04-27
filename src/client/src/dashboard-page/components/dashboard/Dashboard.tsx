import React from 'react';
import { useSelector } from 'react-redux';

import './Dashboard.scss';
import { RootState } from '@store/store';
import { ApplySection, Loader } from '@shared/components';
import { ClaimGrid, ConnectWallet, Placeholder } from '@base/dashboard-page/components';


function Dashboard() {
  const wallet = useSelector((state: RootState) => state.wallet);

  return (
    <div className="c-wrap">
      {false &&
        <Loader placeholderHeight="100vh" />
      }
      {!wallet.isConnected && <ConnectWallet/>}
      <Placeholder />
      <ClaimGrid />
      <ApplySection />
    </div>
  );
}

export default Dashboard;
