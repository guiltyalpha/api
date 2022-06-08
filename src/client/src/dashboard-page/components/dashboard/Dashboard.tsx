import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Box } from '@mui/material';
import * as ethers from 'ethers';

import { updatePageLoaded } from '@store/reducers';
import { RootState, store } from '@store/store';
import { LoggerService } from '@core/services';
import { ClaimGrid, ConnectWallet, Placeholder } from '@base/dashboard-page/components';
import { ProjectService } from '@base/project-page/services';
import { DashboardService } from '@base/dashboard-page/services';
import { AllocationsData } from '@base/dashboard-page/models';
import { DropListItem, Network } from '@shared/models';
import { ApplySection, Tabs } from '@shared/components';
import { TabsData } from '@shared/models/TabsData';
import { HelperService, WalletService } from '@shared/services';

function Dashboard() {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const app = useSelector((state: RootState) => state.app);
  const isSmall = HelperService.isSmallBP()();
  const wallet = useSelector((state: RootState) => state.wallet);

  const [dropListData, setDropListData] = useState<Array<DropListItem>>();
  const [tabsData, setTabsData] = useState<Array<TabsData>>();
  const [selectedDropListItem, setSelectedDropListItem] = useState<number>();

  const updateTabsData = (allocations: AllocationsData, projectAbi: any, chainId: number, network: Network) => {
    const tabs: TabsData[] = [
      {
        itemsLength: allocations.active.length,
        label: `Active (${allocations.active.length})`,
        panel:
          <ClaimGrid
            title="active"
            list={allocations.active}
            chainId={chainId}
            projectAbi={projectAbi}
            network={network}
            onSuccess={() => onSuccess()}
          />,
      },
      {
        itemsLength: allocations.finished.length,
        label: `Completed (${allocations.finished.length})`,
        panel:
          <ClaimGrid
            title="completed"
            list={allocations.finished}
            chainId={chainId}
            projectAbi={projectAbi}
            network={network}
            onSuccess={() => onSuccess()}
          />,
      },
    ];

    if (componentMounted.current) {
      setSelectedDropListItem(chainId);
      setTabsData(tabs);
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

      if (componentMounted.current) {
        setDropListData(networksData);
      }
    } else {
      if (componentMounted.current) {
        setDropListData(null);
      }
    }
  };

  const getClientChainId = async () => {
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const providerNetwork = await provider.getNetwork();

    return providerNetwork.chainId;
  };

  const getNetwork = async (clientChainId: number) => {
    const networks = store.getState().wallet.networks;

    return networks.find((network) => network.chainId === clientChainId);
  };

  const checkNetwork = async (networks: Array<Network>) => {
    const clientChainId = await getClientChainId();
    const isNetworkExist = await getNetwork(clientChainId);

    if (!isNetworkExist) {
      await WalletService.checkNetwork(networks[0].chainId, clientChainId);
    }
  };

  const fetchData = async (networkName?: string): Promise<{networks: Array<Network>, allocations: AllocationsData, projectAbi: any}> | null => {
    if (!WalletService.ethereum) return null;

    try {
      const networks = store.getState().wallet.networks;

      const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
      const allocations = await DashboardService.getAllocations(address, networkName || networks[0].networkName);
      const projectAbi = await ProjectService.getAbi();

      await checkNetwork(networks);

      return { networks, allocations, projectAbi };
    } catch (err) {
      LoggerService.error('Data fetching error', err);
    }

    return null;
  };

  const buildTabs = async (selectedChainId?: number) => {
    if (componentMounted.current) {
      dispatch(updatePageLoaded(false));
    }

    const network = await getNetwork(selectedChainId || await getClientChainId());

    const data = await fetchData(network?.networkName);

    if (data) {
      const { networks, allocations, projectAbi } = data;
      const chainId = network?.chainId || networks[0]?.chainId;

      updateNetworksData(networks);

      if (componentMounted.current) {
        setSelectedDropListItem(network?.chainId || networks[0]?.chainId);
      }

      updateTabsData(allocations, projectAbi, chainId, network || networks[0]);
    }

    if (componentMounted.current) {
      dispatch(updatePageLoaded(true));
    }
  };

  const onWalletConnected = async () => {
    await buildTabs();
  };

  const onDropListSelected = async (newChainId: number) => {
    const clientChainId = await getClientChainId();

    await WalletService.checkNetwork(newChainId, clientChainId);
    await buildTabs(newChainId);
  };

  async function onSuccess() {
    Promise.all([fetchData(), new Promise((resolve) => { setTimeout(resolve, 6000); })])
      .then(async ([data]) => {
        if (componentMounted.current) {
          dispatch(updatePageLoaded(false));
        }

        if (componentMounted.current) {
          setTabsData(null);
        }

        const network = await getNetwork(await getClientChainId());

        setTimeout(() => {
          if (data) {
            const { networks, allocations, projectAbi } = data;

            updateNetworksData(networks);
            updateTabsData(allocations, projectAbi, network.chainId, network);
          }

          if (componentMounted.current) {
            dispatch(updatePageLoaded(true));
          }
        }, 1000);
      })
      .catch((err: any) => {
        LoggerService.error('Data fetching error', err);
      });
  }

  useEffect(() => {
    if (!WalletService.ethereum) return null;

    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    provider.on('network', async () => {
      const clientChainId = await getClientChainId();
      const isNetworkExist = await getNetwork(clientChainId);

      if (isNetworkExist) {
        setSelectedDropListItem(clientChainId);
        await buildTabs(clientChainId);
      }
    });

    return () => {
      componentMounted.current = false;
      provider.off('network');
    };
  }, []);

  return (
    <div className="c-wrap">
      { !wallet.isConnected && <ConnectWallet onWalletConnected={ onWalletConnected } /> }

      { wallet.isConnected &&
        <>
          { tabsData
            && (tabsData[0].itemsLength > 0 || tabsData[1].itemsLength > 0)
            ? (
              <Box mt={ isSmall ? 0 : 0 } pt={ 10 }>
                <h3 className="c-sm-container c-font-28-36 c-sm-font-20-26">Your allocations</h3>

                <Box mt={ 1.5 }>
                  <Tabs
                    tabsData={ tabsData }
                    dropListData={ dropListData }
                    onDropListSelected={ onDropListSelected }
                    selectedDropListIdem={ selectedDropListItem }
                  />
                </Box>
              </Box>
            ) : (
              <Placeholder
                title="Your allocations"
                subTitle="Start by reviewing and participating in ongoing and upcoming projects"
                buttonRedirect={true}
              >
                You haven&#39;t participated in projects
              </Placeholder>
            )
          }
        </>
      }

      <ApplySection />
    </div>
  );
}

export default Dashboard;
