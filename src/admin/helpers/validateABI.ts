import { AGABI20 } from '../contractsData/AGABI20';

import { logger } from '../services/logger';

const log = logger(__filename);

export const validateABI = () => {
  log.info('start ABI validation');
  const validatedFunctions = [
    {
      name: 'newTokenSale',
      inputs: [
        {
          internalType: 'string',
          name: 'saleId',
          type: 'string',
        },
        {
          internalType: 'address',
          name: 'token',
          type: 'address',
        },
        {
          internalType: 'address',
          name: 'tokenHolder',
          type: 'address',
        },
        {
          internalType: 'uint256',
          name: 'tokenDecimals',
          type: 'uint256',
        },
        {
          internalType: 'address',
          name: 'stablecoin',
          type: 'address',
        },
        {
          internalType: 'uint256',
          name: 'stablecoinDecimals',
          type: 'uint256',
        },
        {
          internalType: 'uint256',
          name: 'exchangeRate',
          type: 'uint256',
        },
        {
          internalType: 'uint256',
          name: 'totalAllocation',
          type: 'uint256',
        },
        {
          internalType: 'uint256',
          name: 'startDate',
          type: 'uint256',
        },
        {
          internalType: 'uint256',
          name: 'endDate',
          type: 'uint256',
        },
        {
          components: [
            {
              internalType: 'uint256',
              name: 'percentage',
              type: 'uint256',
            },
            {
              internalType: 'uint256',
              name: 'claimDate',
              type: 'uint256',
            },
          ],
          internalType: 'struct AlphaGuiltyBase.VestingItem[]',
          name: 'vestingItems',
          type: 'tuple[]',
        },
      ],
    },
  ];

  validatedFunctions.forEach((vf) => {
    const res = AGABI20.find((af) => af.name === vf.name);

    if (!res || res.inputs.length !== vf.inputs.length) throw new Error('abi length validation ' + vf.name);

    for (let i = 0; i < vf.inputs.length; i++) {
      if (JSON.stringify(vf.inputs[i]) !== JSON.stringify(res.inputs[i]))
        throw new Error('bad input ' + i + 'for function' + vf.name);
    }
  });

  log.info('ABI successfully validated');
};
