import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import classnames from 'classnames';
import { Box } from '@mui/material';
import * as ethers from 'ethers';

import { WalletService, LoggerService } from '@services';
import { DropListItem, Network } from '@models';
import { RootState, store } from '@store/store';
import { fetchWalletData } from '@store/reducers';

import { ProjectService } from '@pages/project/services';
import { InfoCard } from '@components';

import { AllocationsData, IStatusAllocation } from './models';
import { DashboardService } from './services';

import { Applications } from './components/applications';
import { Allocations } from './components/allocations';

import st from './dashboard.module.css';

const chainFilterStatuses: IStatusAllocation[] = [
  {
    value: 0,
    name: 'Active',
    type: 'active',
  },
  {
    value: 1,
    name: 'Completed',
    type: 'finished',
  },
];

export const Dashboard = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);
  const networkSelect = useRef(null);

  const wallet = useSelector((state: RootState) => state.wallet);
  const [walletLoaded, setWalletLoaded] = useState<boolean>(true);

  const [activeChainFilterStatus, setActiveChainFilterStatus] = useState<number>(0);
  const [selectedChainId, setSelectedNetworkId] = useState<number>(null);
  const [listOfNetworks, setListOfNetworks] = useState<Array<DropListItem>>([]);

  const [allocatiosData, setAllocationsData] = useState<AllocationsData>({
    active: [],
    finished: [],
    list: [],
  });

  const [chainId, setChainId] = useState<number>(null);
  const [projectAbi, setprojectAbi] = useState(null);
  const [network, setNetwork] = useState<Network>(null);
  const [fetchError, setFetchError] = useState<boolean>(false);

  const [dataLoaded, setDataLoaded] = useState<boolean>(true);

  const getProviderNetworkChainId = async () => {
    const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum); // Get current network in Metamask
    const providerNetwork = await networkProvider.getNetwork();

    return providerNetwork.chainId;
  };

  const getLocalNetwork = async (chainId: number) => {
    const networks = store.getState().wallet.networks;

    return networks.find((network) => network.chainId === chainId);
  };

  const fetchData = async (chainId?: number) => {
    if (!WalletService.ethereum) {
      return;
    }

    const isWalletConnected = store.getState().wallet.isConnected;

    if(!isWalletConnected) {
      return;
    }

    setDataLoaded(false);
    setFetchError(false);

    try {
      const networks = store.getState().wallet.networks;
      let network = await getLocalNetwork(chainId || await getProviderNetworkChainId());

      if (!network) {
        network = networks[0];
        setSelectedNetworkId(network.chainId);
      }

      const { networkName } = network;

      const [address] = await WalletService.getNetworkData();
      const allocations = await DashboardService.getAllocations(address, networkName);
      const projectAbi = await ProjectService.getAbi('erc721');
      // const projectNFTAbi = await ProjectService.getAbi('erc721');
      // const projectTokenAbi = await ProjectService.getAbi('erc20');

      if (componentMounted.current) {
        setAllocationsData(allocations);
        setChainId(network.chainId);
        setprojectAbi(projectAbi);
        setNetwork(network);
        setSelectedNetworkId(network.chainId);
      }
    } catch (err) {
      if (componentMounted.current) {
        setAllocationsData({ active: [], finished: [], list: [] });
        setChainId(null);
        setprojectAbi(null);
        setNetwork(null);
        setFetchError(true);
      }

      LoggerService.error('Error during fetch data', err);
    } finally {
      if (componentMounted.current) {
        setDataLoaded(true);
      }
    }
  };

  const createListOfNetworks = async () => {
    const networks = store.getState().wallet.networks;

    if (networks.length) {
      const networksData: DropListItem[] = networks.map((item) => (
        {
          img: item.icon,
          name: item.networkName,
          value: item.chainId,
        }
      ));

      if (componentMounted.current) {
        setListOfNetworks(networksData);
      }
    } else {
      if (componentMounted.current) {
        setListOfNetworks([]);
      }
    }
  };

  const handleNetworkChange = async (chainId: number) => {
    if (componentMounted.current) {
      setDataLoaded(false);
      setFetchError(false);
    }

    try {
      const providerChainId = await getProviderNetworkChainId();
      const data = await WalletService.checkNetwork(chainId, providerChainId);

      if ((data === 'rejected' || data === 'initial') && componentMounted.current) {
        fetchData(chainId);
      }
    } catch (err) {
      LoggerService.error('Error during drop list selected', err);
    }
  };

  const connectWallet = async () => {
    if (componentMounted.current) {
      setWalletLoaded(false);
    }

    try {
      await dispatch(fetchWalletData());

      if (!chainId) {
        return;
      }

      fetchData();
    } catch (err: any) {
      LoggerService.error('Error during connecting wallet', err);
    } finally {
      if (componentMounted.current) {
        setWalletLoaded(true);
      }
    }
  };

  useEffect(() => {
    createListOfNetworks();

    if (!WalletService.ethereum) {
      return null;
    }

    const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    networkProvider.on('network', async (newNetwork) => {
      const { chainId } = newNetwork;

      setChainId(chainId);

      fetchData();
    });

    return () => {
      componentMounted.current = false;
      networkProvider.off('network');
    };
  }, []);

  return (
    <>
      { !wallet.isConnected ? (
        <InfoCard
          title="Please, connect wallet"
          subTitle="Connect your wallet and start participating in sales"
          actionName="Connect Wallet"
          loading={ !walletLoaded }
          onClick={ connectWallet }
        />
      ) : (
        <Box
          className={ classnames(st.wrapper, 'c-wrap') }
          mt={ 5 }
          mb={ 5 }
        >
          <Applications
            projects={ allocatiosData.list }
            dataLoaded={ dataLoaded }
            listOfNetworks={ listOfNetworks }
          />

          <Box
            mt={ 10 }
          >
            <Allocations
              wallet={ wallet }
              chainFilterStatuses={ chainFilterStatuses }
              activeChainFilterStatus={ activeChainFilterStatus }
              selectedChainId={ selectedChainId }
              listOfNetworks={ listOfNetworks }
              networkSelect={ networkSelect }
              dataLoaded={ dataLoaded }
              fetchError={ fetchError }
              allocatiosData={ allocatiosData }
              chainId={ chainId }
              projectAbi={ projectAbi }
              network={ network }
              fetchData={ fetchData }
              handleNetworkChange={ handleNetworkChange }
              setActiveChainFilterStatus={ setActiveChainFilterStatus }
            />
          </Box>
        </Box>
      ) }
    </>
  );
};
