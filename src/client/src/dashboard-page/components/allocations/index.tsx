import React from 'react';

import { Box } from '@mui/material';

import { Select, Button } from '@shared/components';
import { Placeholder } from './placeholder';

import st from './allocations.module.css';
import { ClaimGrid } from './claim-grid';
import { DropListItem, Network, WalletState } from '@base/shared/models';
import { AllocationsData, IStatusAllocation } from '../../models';

type Props = {
  wallet: WalletState
  chainFilterStatuses: IStatusAllocation[]
  activeChainFilterStatus: number
  selectedChainId: number
  listOfNetworks: DropListItem[]
  networkSelect: React.MutableRefObject<any>
  dataLoaded: boolean
  fetchError: boolean
  allocatiosData: AllocationsData
  chainId: number
  projectAbi: any
  network: Network
  fetchData: () => Promise<void>
  handleNetworkChange: (chainId: number) => Promise<void>
  setActiveChainFilterStatus: React.Dispatch<React.SetStateAction<number>>
}

export const Allocations = ({
  wallet,
  chainFilterStatuses,
  activeChainFilterStatus,
  selectedChainId,
  listOfNetworks,
  networkSelect,
  dataLoaded,
  fetchError,
  allocatiosData,
  chainId,
  projectAbi,
  network,
  fetchData,
  handleNetworkChange,
  setActiveChainFilterStatus,
}: Props) => {
  // async function onSuccess() {
  //   Promise.all([fetchData(), new Promise((resolve) => { setTimeout(resolve, 6000); })])
  //     .then(async ([data]) => {
  //       setLoading(true);
  //       setTabsData(null);

  //       const network = await getNetwork(await getClientChainId());

  //       setTimeout(() => {
  //         if (data) {
  //           const { networks, allocations, projectAbi } = data;

  //           updateNetworksData(networks);
  //           updateTabsData(allocations, projectAbi, network.chainId, network);
  //         }

  //         setLoading(false);
  //       }, 1000);
  //     })
  //     .catch((err: any) => {
  //       LoggerService.error('Data fetching error', err);
  //     });
  // }

  return (
    <>
      { wallet.isConnected && (
        <>
          <section className={ st['items-head'] }>
            <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700 c-user-select-none">Your</p>

            <Select
              selectedValue={ activeChainFilterStatus }
              items={ chainFilterStatuses }
              onSelected={ setActiveChainFilterStatus }
            />

            <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700 c-user-select-none">alocations in</p>

            { selectedChainId && listOfNetworks.length > 0 && networkSelect && (
              <Select
                selectedValue={ selectedChainId }
                items={ listOfNetworks }
                onSelected={ (newNetworkId) => handleNetworkChange(newNetworkId) }
                isLoaded={ dataLoaded }
                accessor={ networkSelect }
              />
            ) }
          </section>

          { !dataLoaded && (
            <Box mt={ 2 }>
              <Placeholder loaded={ false }/>
            </Box>
          ) }

          { dataLoaded && !fetchError && (allocatiosData as any)[chainFilterStatuses[activeChainFilterStatus].type].length > 0 && (
            <ClaimGrid
              list={ (allocatiosData as any)[chainFilterStatuses[activeChainFilterStatus].type] }
              chainId={ chainId }
              projectAbi={ projectAbi }
              network={ network }
              onSuccess={ () => fetchData() }
            />
          ) }

          { dataLoaded && !fetchError && (allocatiosData as any)[chainFilterStatuses[activeChainFilterStatus].type].length === 0 && (
            <Box mt={ 2 }>
              <Placeholder
                title={ `You don't have any ${ chainFilterStatuses[activeChainFilterStatus].name.toLocaleLowerCase()}` }
                subtitle={ `${ (listOfNetworks.find(el => el.value === chainId))?.name } projects yet` }
              />
            </Box>
          ) }

          { dataLoaded && fetchError && (
            <Box mt={ 2 }>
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
    </>
  );
};
