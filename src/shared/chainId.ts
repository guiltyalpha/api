import { getConfig } from './config';

export const getChain = (projectCurrency: string | null) => {
  const config = getConfig();

  const ETH_CHAIN_ID = 1;
  const BSC_CHAIN_ID = 56;

  const ethObj = { chaindId: ETH_CHAIN_ID, node: config.ethNode };
  const bscObj = { chaindId: BSC_CHAIN_ID, node: config.bscNode };

  if (!projectCurrency) return ethObj;
  if (['BUSD'].includes(projectCurrency)) return bscObj;
  if (['ETH'].includes(projectCurrency)) return ethObj;
  return ethObj;
};
