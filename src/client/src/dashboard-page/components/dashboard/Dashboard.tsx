import React from 'react';
import { useSelector } from 'react-redux';

import './Dashboard.scss';
import { RootState } from '@store/store';
import { ApplySection, Loader, Tabs } from '@shared/components';
import { ClaimGrid, ConnectWallet, Placeholder } from '@base/dashboard-page/components';
import { TabsData } from '@shared/models/TabsData';

function Dashboard() {
  const wallet = useSelector((state: RootState) => state.wallet);

  const claims = [{}, {}, {}];
  const claims2 = [{}, {}];

  const tabsData: TabsData[] = [
    {
      label: `Active (${claims.length})`,
      panel: <ClaimGrid list={claims} />,
    },
    {
      label: `Completed (${claims2.length})`,
      panel: <ClaimGrid list={claims2} />,
    },
  ];

  return (
    <div className="c-wrap">
      {false &&
        <Loader />
      }
      {!wallet.isConnected && <ConnectWallet/>}
      <Placeholder />
      <ClaimGrid list={claims} />
      <Tabs tabsData={tabsData} />
      <ApplySection />
    </div>
  );
}

export default Dashboard;
