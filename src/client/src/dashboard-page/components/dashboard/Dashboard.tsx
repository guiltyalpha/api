import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Box } from '@mui/material';

import './Dashboard.scss';
import { RootState } from '@store/store';
import { LoggerService } from '@core/services';
import { ClaimGrid, ConnectWallet, Placeholder } from '@base/dashboard-page/components';
import { ProjectService } from '@base/project-page/services';
import { DashboardService } from '@base/dashboard-page/services';
import { AllocationsData } from '@base/dashboard-page/models';
import { DropListItem, Network } from '@shared/models';
import { ApplySection, Loader, Tabs } from '@shared/components';
import { TabsData } from '@shared/models/TabsData';
import { HelperService, WalletService } from '@shared/services';
import { store } from '@store/store';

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
              onSuccess={() => onSuccess()}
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
              onSuccess={() => onSuccess()}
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

  const fetchData = async (): Promise<{networks: Array<Network>, allocations: AllocationsData, projectAbi: any}> | null => {
    if (!WalletService.ethereum) return null;

    try {
      const networks = store.getState().wallet.networks;

      const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
      const allocations = await DashboardService.getAllocations(address, networks[0].networkName);
      const projectAbi = await ProjectService.getAbi();

      return { networks, allocations, projectAbi };
    } catch (err) {
      LoggerService.warn('Data fetching error', err);
    }

    return null;
  };

  const buildTabs = async () => {
    setLoading(true);
    const data = await fetchData();

    if (data) {
      const { networks, allocations, projectAbi } = data;

      updateNetworksData(networks);
      updateTabsData(allocations, projectAbi, networks[0]?.chainId, networks[0]);
    }
    setLoading(false);
  };

  const onWalletConnected = async () => {
    await buildTabs();
  };

  async function onSuccess() {
    Promise.all([fetchData(), new Promise((resolve) => { setTimeout(resolve, 6000); })])
      .then(([data]) => {
        setLoading(true);
        setDropListData(null);
        setTabsData(null);

        setTimeout(() => {
          if (data) {
            const { networks, allocations, projectAbi } = data;

            updateNetworksData(networks);
            updateTabsData(allocations, projectAbi, networks[0]?.chainId, networks[0]);
          }

          setLoading(false);
        }, 1000);
      })
      .catch((err: any) => {
        LoggerService.warn('Data fetching error', err);
      });
  }

  useEffect(() => {
    if (!WalletService.ethereum) return;

    if (wallet.isConnected) {
      buildTabs();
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
