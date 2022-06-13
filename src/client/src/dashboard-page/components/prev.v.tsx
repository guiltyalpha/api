import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import classnames from 'classnames';
import * as ethers from 'ethers';

import { WalletService } from '@shared/services';
import { LoggerService } from '@core/services';
import { RootState, store } from '@store/store';
import { updatePageLoaded, fetchWalletData } from '@store/reducers';
// import { ProjectService } from '@base/project-page/services';
// import { DashboardService } from '@base/dashboard-page/services';
// import { AllocationsData } from '@base/dashboard-page/models';
import { DropListItem, WalletData, Network } from '@shared/models';
import { Tabs, Select } from '@shared/components';
import { TabsData } from '@shared/models/TabsData';

import { ConnectWallet } from './connect-wallet';
// import { Placeholder } from './placeholder';
// import { ClaimGrid } from './claim-grid';

import st from './dashboard.module.css';

const statuses = [
  {
    value: 1,
    name: 'Active',
  },
  {
    value: 2,
    name: 'Completed',
  }
]

export const Dashboard = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);
  const networkSelect = useRef(null);

  // const app = useSelector((state: RootState) => state.app);
  const wallet = useSelector((state: RootState) => state.wallet);

  const [walletLoaded, setWalletLoaded] = useState<boolean>(true);
  const [selectedNetworkId, setSelectedNetworkId] = useState<number>();
  const [activeTab] = useState<number>(1);

  // const [selectedDropListItem, setSelectedDropListItem] = useState<number>();
  const [listOfNetworks, setListOfNetworks] = useState<Array<DropListItem>>();
  // const [dropListData, setDropListData] = useState<Array<DropListItem>>();

  const [tabsData, setTabsData] = useState<Array<TabsData>>();

  // const getClientChainId = async () => {
  //   const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
  //   const providerNetwork = await provider.getNetwork();

  //   return providerNetwork.chainId;
  // };

  // const getNetwork = async (clientChainId: number) => {
  //   const networks = store.getState().wallet.networks;

  //   return networks.find((network) => network.chainId === clientChainId);
  // };

  // const connectWallet = async () => {
  //   if (componentMounted.current) {
  //     setWalletLoaded(false);
  //   }

  //   try {
  //     const { payload }: any = await dispatch(fetchWalletData());
  //     console.log(payload);

  //     getData(activeTab, payload?.network?.chainId);
  //   } catch (err: any) {
  //     LoggerService.error('Error during connecting wallet', err);
  //   } finally {
  //     if (componentMounted.current) {
  //       setWalletLoaded(true);
  //     }
  //   }
  // };

  // const setupNetworksDropdown = async () => {
  //   try {
  //     const clientChainId = await getClientChainId();
  //     const isNetworkExist = await getNetwork(clientChainId);

  //     if(isNetworkExist) {
  //       setSelectedNetworkId(clientChainId);
  //       updateNetworksData();

  //       // initiate data request
  //       getData(activeTab, selectedNetworkId);
  //     }

  //     // TODO: check !isNetworkExist logic
  //   } catch (err) {
  //     LoggerService.error('Error during setup basic elements', err);
  //   }
  // };

  // const updateNetworksData = async () => {
  //   const networks = store.getState().wallet.networks;

  //   if (networks.length) {
  //     const networksData: DropListItem[] = networks.map((item) => (
  //       {
  //         img: item.icon,
  //         name: item.networkName,
  //         value: item.chainId,
  //       }
  //     ));

  //     if (componentMounted.current) {
  //       setListOfNetworks(networksData);
  //     }

  //     return;
  //   }

  //   if (componentMounted.current) {
  //     setListOfNetworks(null);
  //   }
  // };

  // const handleNetworkChange = async (newNetworkId: number) => {
  //   try {
  //     const clientChainId = await getClientChainId();

  //     const data = await WalletService.checkNetwork(newNetworkId, clientChainId);

  //     if(data === 'rejected' && componentMounted.current) {
  //       networkSelect.current(clientChainId);
  //     }

  //     if(data === 'changed') {
  //       await getData(activeTab, newNetworkId);
  //     }
  //   } catch (err) {
  //     LoggerService.error('Error during drop list selected', err);
  //   }
  // };

  // const handleStatusChange = async (newStatusId: number) => {
  //   try {
  //     await getData(newStatusId, selectedNetworkId);
  //   } catch (err) {
  //     LoggerService.error('Error during drop list selected', err);
  //   }
  // };

  // const getData = async (newStatusId: number, selectedNetworkId: number) => {
  //   if (!WalletService.ethereum) return;

  //   console.log('newStatusId: ', newStatusId);
  //   console.log('selectedNetworkId: ', selectedNetworkId);

  //   try {
  //     // const network = await getNetwork(selectedNetworkId);

  //     // console.log(network);
  //   } catch (err) {
  //     LoggerService.error('Data fetching error', err);
  //   }
  // };

  // const checkNetwork = async (networks: Array<Network>) => {
  //   const clientChainId = await getClientChainId();
  //   const isNetworkExist = await getNetwork(clientChainId);

  //   if (!isNetworkExist) {
  //     await WalletService.checkNetwork(networks[0].chainId, clientChainId);
  //   }
  // };

  // const updateTabsData = (allocations: AllocationsData, projectAbi: any, chainId: number, network: Network) => {
  //   const tabs: TabsData[] = [
  //     {
  //       itemsLength: allocations.active.length,
  //       label: `Active (${allocations.active.length})`,
  //       panel:
  //         <ClaimGrid
  //           title="active"
  //           list={ allocations.active }
  //           chainId={ chainId }
  //           projectAbi={ projectAbi }
  //           network={ network }
  //           onSuccess={ () => onSuccess() }
  //         />,
  //     },
  //     {
  //       itemsLength: allocations.finished.length,
  //       label: `Completed (${allocations.finished.length})`,
  //       panel:
  //         <ClaimGrid
  //           title="completed"
  //           list={ allocations.finished }
  //           chainId={ chainId }
  //           projectAbi={ projectAbi }
  //           network={ network }
  //           onSuccess={ () => onSuccess() }
  //         />,
  //     },
  //   ];

  //   if (componentMounted.current) {
  //     setSelectedDropListItem(chainId);
  //     setTabsData(tabs);
  //   }
  // };

  // const fetchData = async (networkName?: string): Promise<{networks: Array<Network>, allocations: AllocationsData, projectAbi: any}> | null => {
  //   if (!WalletService.ethereum) return null;

  //   try {
  //     const networks = store.getState().wallet.networks;

  //     const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
  //     const allocations = await DashboardService.getAllocations(address, networkName || networks[0].networkName);
  //     const projectAbi = await ProjectService.getAbi();

  //     await checkNetwork(networks);

  //     return { networks, allocations, projectAbi };
  //   } catch (err) {
  //     LoggerService.error('Data fetching error', err);
  //   }

  //   return null;
  // };

  // const buildTabs = async (selectedChainId?: number) => {
  //   if (componentMounted.current && app.isPageLoaded) {
  //     dispatch(updatePageLoaded(false));
  //   }

  //   const network = await getNetwork(selectedChainId || await getClientChainId());
  //   const data = await fetchData(network?.networkName);

  //   if (data) {
  //     const { networks, allocations, projectAbi } = data;
  //     const chainId = network?.chainId || networks[0]?.chainId;

  //     updateNetworksData(networks);

  //     if (componentMounted.current) {
  //       setSelectedDropListItem(network?.chainId || networks[0]?.chainId);
  //     }

  //     updateTabsData(allocations, projectAbi, chainId, network || networks[0]);
  //   }

  //   if (componentMounted.current) {
  //     dispatch(updatePageLoaded(true));
  //   }
  // };

  // async function onSuccess() {
  //   if (componentMounted.current && app.isPageLoaded) {
  //     dispatch(updatePageLoaded(false));
  //   }

  //   Promise.all([fetchData(), new Promise((resolve) => { setTimeout(resolve, 6000); })])
  //     .then(async ([data]) => {
  //       if (componentMounted.current) {
  //         setTabsData(null);
  //       }

  //       const network = await getNetwork(await getClientChainId());

  //       setTimeout(() => {
  //         if (data) {
  //           const { networks, allocations, projectAbi } = data;

  //           updateNetworksData(networks);
  //           updateTabsData(allocations, projectAbi, network.chainId, network);
  //         }

  //         if (componentMounted.current) {
  //           dispatch(updatePageLoaded(true));
  //         }
  //       }, 1000);
  //     })
  //     .catch((err: any) => {
  //       LoggerService.error('Data fetching error', err);
  //     });
  // }

  useEffect(() => {
    dispatch(updatePageLoaded(false));

    if (!WalletService.ethereum) {
      dispatch(updatePageLoaded(true));
      return null;
    }

    console.log('here');

    // const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    // provider.on('network', async () => {
      // setupNetworksDropdown();

      if (componentMounted.current) {
        dispatch(updatePageLoaded(true));
      }
    // });

    return () => {
      componentMounted.current = false;
      // provider.off('network');
    };
  }, [wallet.isConnected]);

  return (
    <div className={ classnames(st.wrapper, 'c-wrap') }>
      { !wallet.isConnected ? (
        <ConnectWallet
          connectWallet={ connectWallet }
          loading={ walletLoaded }
        />
      ) : (
        <>
          <section className={ st['items-head'] }>
            <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700">Your</p>

            {/* <Select
              selectedValue={ activeTab }
              items={ statuses }
              onSelected={ handleStatusChange }
            /> */}

            <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700">alocations in</p>

            {/* { selectedNetworkId && listOfNetworks && networkSelect && (
              <Select
                selectedValue={ selectedNetworkId }
                items={ listOfNetworks }
                onSelected={ handleNetworkChange }
                accessor={ networkSelect }
              />
            ) } */}
          </section>

          <section>
            { tabsData && (
              <p>{ JSON.stringify(tabsData, null, 2) }</p>
            )}
          </section>
        </>
      )}
    </div>
  );
};
