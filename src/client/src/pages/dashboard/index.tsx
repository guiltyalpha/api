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

  const fetchData = async () => {
    if(!WalletService.ethereum) {
      return;
    }

    setDataLoaded(false);
    setFetchError(false);

    // console.log('Fetch data: data request');

    try {
      const network = await getLocalNetwork(await getProviderNetworkChainId());
      const { networkName } = network;

      const [ address ] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
      const allocations = await DashboardService.getAllocations(address, networkName); // unstable part
      const projectAbi = await ProjectService.getAbi('erc20'); // TODO check why always 'erc20'

      // console.log('Fetch data network:', network);
      // console.log('Fetch data allocations:', allocations);
      // console.log('Fetch data projectAbi:', projectAbi);

      if (componentMounted.current) {
        setAllocationsData(allocations);
        setChainId(network.chainId);
        setprojectAbi(projectAbi);
        setNetwork(network);
        setSelectedNetworkId(network.chainId);
      }
    } catch (err) {
      console.log('Fetch data error');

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

  const getProviderNetworkChainId = async () => {
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const providerNetwork = await provider.getNetwork();

    return providerNetwork.chainId;
  };

  const getLocalNetwork = async (clientChainId: number) => {
    const networks = store.getState().wallet.networks;

    return networks.find((network) => network.chainId === clientChainId);
  };

  const handleNetworkChange = async (chainId: number) => {
    if (componentMounted.current) {
      setDataLoaded(false);
      setFetchError(false);
    }

    try {
      const providerChainId = await getProviderNetworkChainId();

      // TODO Check if it can be different values
      // console.log('Handle network change: provider chain id', providerChainId);
      // console.log('Handle network change: selected chain id', chainId);

      const data = await WalletService.checkNetwork(chainId, providerChainId); // Check can this be different values
      // console.log('Handle network change: check network', data);

      if(data === 'rejected' && componentMounted.current) {
        setDataLoaded(true);
        networkSelect.current(providerChainId);
      }

      if(data === 'initial' && componentMounted.current) {
        setDataLoaded(true);
      }
    } catch (err) {
      LoggerService.error('Error during drop list selected', err);
    }
  }

  const connectWallet = async () => {
    if (componentMounted.current) {
      setWalletLoaded(false);
    }

    try {
      await dispatch(fetchWalletData());

      if(!chainId) {
        // console.log('Connect wallet: Chain Id null');
        return;
      }

      const isNetworkExist = await getLocalNetwork(chainId);
      const isWalletConnected = store.getState().wallet.isConnected;

      if(isWalletConnected && isNetworkExist?.chainId) {
        // console.log('Connect wallet: Request data flow');

        fetchData();
      }

      if(isWalletConnected && !isNetworkExist?.chainId) {
        const networks = store.getState().wallet.networks;
        // console.log('Change network flow');

        handleNetworkChange(networks[0].chainId);
      }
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

    if(!WalletService.ethereum) {
      return;
    }

    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    provider.on('network', async (newNetwork, oldNetwork) => {
      // console.log('Provider on change data', data);

      const { chainId } = newNetwork;
      setChainId(chainId);
      setSelectedNetworkId(chainId);

      const isNetworkExist = await getLocalNetwork(chainId);
      const isWalletConnected = store.getState().wallet.isConnected;

      // console.log('Provider isNetworkExist: ', isNetworkExist?.chainId);
      // console.log('Provider isWalletConnected: ', isWalletConnected);

      if(isWalletConnected && isNetworkExist?.chainId) {
        // console.log('Provider on change: Request data flow');

        fetchData();
      }

      if(isWalletConnected && !isNetworkExist?.chainId) {
        const networks = store.getState().wallet.networks;
        // console.log('Provider on change: Change network flow');

        handleNetworkChange(networks[0].chainId);
      }
    });

    return () => {
      componentMounted.current = false;
      provider.off('network');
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
