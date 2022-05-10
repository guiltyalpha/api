import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Box } from '@mui/material';

import './Dashboard.scss';
import { RootState } from '@store/store';
import { LoggerService } from '@core/services';
import { ClaimGrid, ConnectWallet, Placeholder } from '@base/dashboard-page/components';
import { ProjectService } from '@base/project-page/services';
import { DashboardService } from '@base/dashboard-page/services';
import { AllocationsData, Network } from '@base/dashboard-page/models';
import { DropListItem, WalletData } from '@shared/models';
import { ApplySection, Loader, Tabs } from '@shared/components';
import { TabsData } from '@shared/models/TabsData';
import { HelperService, WalletService } from '@shared/services';

function Dashboard() {
  const isSmall = HelperService.isSmallBP()();
  const wallet = useSelector((state: RootState) => state.wallet);

  const [loading, setLoading] = useState<boolean>(false);
  const [dropListData, setDropListData] = useState<Array<DropListItem>>();
  const [tabsData, setTabsData] = useState<Array<TabsData>>();

  const updateTabsData = (allocations: AllocationsData, projectAbi: any, chainId: number, network: Network) => {
    if (allocations.active.length || allocations.finished.length) {
      const tabs: TabsData[] = [
        {
          label: `Active (${allocations.active.length})`,
          panel:
            <ClaimGrid
              list={allocations.active}
              chainId={chainId}
              projectAbi={projectAbi}
              network={network}
            />,
        },
        {
          label: `Completed (${allocations.finished.length})`,
          panel:
            <ClaimGrid
              list={allocations.finished}
              chainId={chainId}
              projectAbi={projectAbi}
              network={network}
            />,
        },
      ];

      setTabsData(tabs);
    } else {
      setTabsData(null);
    }
  };

  const updateNetworksData = (networks: Array<Network>) => {
    if (networks.length) {
      const networksData: DropListItem[] = networks.map((item) => {
        return {
          img: item.icon,
          name: item.networkName,
          value: item.chainId,
        };
      });

      setDropListData(networksData);
    } else {
      setDropListData(null);
    }
  };

  const onDropListSelected = () => {
    //TODO: TBD
  };

  const fetchData = async (walletData: WalletData) => {
    if (!WalletService.ethereum) return;

    setLoading(true);
    try {
      const networks = await DashboardService.getNetworks();

      const chainId = networks[0]?.chainId;

      updateNetworksData(networks);

      const allocations = await DashboardService.getAllocations(walletData.address, networks[0].networkName);
      const projectAbi = await ProjectService.getAbi();

      updateTabsData(allocations, projectAbi, chainId, networks[0]);
    } catch (err) {
      LoggerService.warn('Data fetching error', err);
    }
    setLoading(false);
  };

  const onWalletConnected = async (data: WalletData) => {
    await fetchData(data);
  };

  useEffect(() => {
    if (!WalletService.ethereum) return;

    if (wallet.isConnected) {
      fetchData(wallet);
    }
  }, []);

  return (
    <div className="c-wrap">
      {loading &&
        <Loader />
      }
      {!wallet.isConnected && <ConnectWallet onWalletConnected={onWalletConnected} />}
      {wallet.isConnected && !loading &&
        <>
          {!tabsData &&
            <Placeholder
              title="Claim available tokens"
              subTitle="Start by reviewing and participating in ongoing and upcoming projects"
              buttonRedirect={true}
            >
              You haven&#39;t participated in projects
            </Placeholder>
          }
          {!!tabsData &&
            <Box mt={isSmall ? 0 : 0} pt={10}>
              <h3 className="c-sm-container c-font-28-36 c-sm-font-20-26">Your allocations</h3>
              <Box mt={1.5}>
                <Tabs tabsData={tabsData} dropListData={dropListData} onDropListSelected={onDropListSelected} />
              </Box>
            </Box>
          }
        </>
      }
      <ApplySection />
    </div>
  );
}

export default Dashboard;
