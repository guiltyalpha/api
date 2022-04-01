import { getConfig } from './config';

export const getChain = (projectCurrency: string | null) => {
  const config = getConfig();

  const ETH_CHAIN_ID = 1;
  const BSC_CHAIN_ID = 56;
  const RINKEBY_CHAIN_ID = 4;

  const ethObj = { chaindId: ETH_CHAIN_ID, node: config.ethNode };
  const bscObj = { chaindId: BSC_CHAIN_ID, node: config.bscNode };
  const rinkebyObj = { chaindId: RINKEBY_CHAIN_ID, node: config.rinkebyNode };

  if (!projectCurrency) return ethObj;
  if (['BUSD', 'BNB'].includes(projectCurrency)) return bscObj;
  if (['ETH', 'USDT'].includes(projectCurrency)) return ethObj;
  return rinkebyObj;
};
