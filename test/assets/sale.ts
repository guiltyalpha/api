export const createSale = (projectId) => {
  return {
    projectId,
    tokenHolder: '0x798e8d9ea6582d7a6607286F30808256c0f8ad5c',
    totalSupply: 2350000,
    headImage: '',
    hardCap: 47000,
    vesting: [
      { percentage: 50, claimDate: 1655794554000 },
      { percentage: 50, claimDate: 1755794554000 },
    ],
    minAllocation: 0.02,
    maxAllocation: 47000,
    pricePerToken: 0.05,
    gasLimit: 500000,
    gasPrice: 10000000000,
    hideAllocation: false,
    hideProgress: false,
    generatedTokenDecimals: 10,
    exchangeRate: 8,
    generatedStableDecimals: 8,
    minTokenPart: 0.00000001,
    handled: false,
  };
};

export const updateSale = {
  tokenHolder: '0x798e8d9ea6582d7a6607286F30808256c0f8aaaa',
  totalSupply: 2000000,
  headImage: 'updateheadimage.png',
  hardCap: 50000,
  vesting: [
    { percentage: 30, claimDate: 1655794554000 },
    { percentage: 70, claimDate: 1755794554000 },
  ],
  minAllocation: 0.5,
  maxAllocation: 50000,
  pricePerToken: 0.5,
};

export const failedCreateSale = (projectId) => {
  return {
    projectId,
    tokenHolder: '0x798e8d9ea6582d7a6607286F30808256c0f8ad5c',
    totalSupply: 2350000,
    headImage: '',
    hardCap: 47000,
    vesting: [
      { percentage: 500, claimDate: 1655794554000 },
      { percentage: 50, claimDate: 1755794554000 },
    ],
    minAllocation: 0.02,
  };
};
