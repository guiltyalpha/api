import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import classnames from 'classnames';
import * as ethers from 'ethers';

import { WalletService } from '@shared/services';
import { LoggerService } from '@core/services';
import { RootState, store } from '@store/store';
import { updatePageLoaded, fetchWalletData } from '@store/reducers';
import { DropListItem, WalletData, Network } from '@shared/models';
import { Box } from '@mui/material';
import { AllocationsData } from '../models';

import { ProjectService } from '@base/project-page/services';
import { DashboardService } from '@base/dashboard-page/services';

import { Select, Button } from '@shared/components';
import { Placeholder } from './placeholder';

import { ConnectWallet } from './connect-wallet';

import st from './dashboard.module.css';
import { ClaimGrid } from './claim-grid';

const chainFilterStatuses = [
  {
    value: 0,
    name: 'Active',
    type: 'active',
  },
  {
    value: 1,
    name: 'Completed',
    type: 'finished',
  }
]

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
    finished: []
  });
  const [chainId, setChainId] = useState<number>(null);
  const [projectAbi, setprojectAbi] = useState(null);
  const [network, setNetwork] = useState<Network>(null);
  const [fetchError, setFetchError] = useState<boolean>(false);

  const [cardsLoaded, setCardsLoaded] = useState<boolean>(true);

  const fetchData = async () => {
    if(!WalletService.ethereum) {
      return;
    }

    setCardsLoaded(false);
    setFetchError(false);

    // console.log('Fetch data: data request');

    try {
      const network = await getLocalNetwork(await getProviderNetworkChainId());
      const { networkName } = network;

      const [ address ] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
      const allocations = await DashboardService.getAllocations(address, networkName); // unstable part
      const projectAbi = await ProjectService.getAbi(); // unstable part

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
        setAllocationsData({ active: [], finished: [] });
        setChainId(null);
        setprojectAbi(null);
        setNetwork(null);

        setFetchError(true);
      }

      LoggerService.error('Error during fetch data', err);
    } finally {
      if (componentMounted.current) {
        setCardsLoaded(true);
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
      setCardsLoaded(false);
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
        setCardsLoaded(true);
        networkSelect.current(providerChainId);
      }

      if(data === 'initial' && componentMounted.current) {
        setCardsLoaded(true);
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
    dispatch(updatePageLoaded(true));
    createListOfNetworks();

    const provider = new ethers.providers.Web3Provider(WalletService.ethereum, 'any');

    provider.on('network', async (data) => {
      // console.log('Provider on change data', data);

      const { chainId } = data;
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
    <div className={ classnames(st.wrapper, 'c-wrap') }>
      { !wallet.isConnected && (
        <ConnectWallet
          connectWallet={ connectWallet }
          loading={ walletLoaded }
        />
      ) }

      { wallet.isConnected && (
        <>
          <section className={ st['items-head'] }>
            <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700">Your</p>

            <Select
              selectedValue={ activeChainFilterStatus }
              items={ chainFilterStatuses }
              onSelected={ setActiveChainFilterStatus }
            />

            <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700">alocations in</p>

            { selectedChainId && listOfNetworks.length > 0 && networkSelect && (
              <Select
                selectedValue={ selectedChainId }
                items={ listOfNetworks }
                onSelected={ (newNetworkId) => handleNetworkChange(newNetworkId) }
                isLoaded={ cardsLoaded }
                accessor={ networkSelect }
              />
            ) }
          </section>

          { !cardsLoaded && (
            <Box
              mt={ 2 }
              mb={ 10 }
            >
              <Placeholder loaded={ false }/>
            </Box>
          ) }

          { cardsLoaded && !fetchError && (allocatiosData as any)[chainFilterStatuses[activeChainFilterStatus].type].length > 0 && (
            <Box
              mb={ 10 }
            >
              <ClaimGrid
                title={ activeChainFilterStatus === 0 ? 'active' : 'finished' }
                list={ (allocatiosData as any)[chainFilterStatuses[activeChainFilterStatus].type] }
                chainId={ chainId }
                projectAbi={ projectAbi }
                network={ network }
                onSuccess={ () => fetchData() }
              />
            </Box>
          ) }

          { cardsLoaded && !fetchError && (allocatiosData as any)[chainFilterStatuses[activeChainFilterStatus].type].length === 0 && (
            <Box
              mt={ 2 }
              mb={ 10 }
            >
              <Placeholder
                title={ `You don't have any ${ chainFilterStatuses[activeChainFilterStatus].name.toLocaleLowerCase()}` }
                subtitle={ `${ (listOfNetworks.find(el => el.value === chainId))?.name } projects yet` }
              />
            </Box>
          ) }


          { cardsLoaded && fetchError && (
            <Box
              mt={ 2 }
              mb={ 10 }
            >
              <Placeholder>
                <>
                  <Box
                    component="p"
                    mb={ 2 }
                  >Ouch! Something went wrong</Box>

                  <Button
                    type="primary"
                    onClick={ () => fetchData() }
                  >Try again</Button>
                </>
              </Placeholder>
            </Box>
          ) }
        </>
      )}
    </div>
  );
};
