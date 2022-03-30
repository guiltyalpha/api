export const getChainId = (projectCurrency: string | null) => {
  const ETH_CHAIN_ID = 1;
  const BSC_CHAIN_ID = 56;

  if (!projectCurrency) return ETH_CHAIN_ID;

  if (['BUSD'].includes(projectCurrency)) return BSC_CHAIN_ID;

  if (['ETH'].includes(projectCurrency)) return ETH_CHAIN_ID;

  return ETH_CHAIN_ID;
};
