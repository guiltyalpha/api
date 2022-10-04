import { getManager, getRepository } from 'typeorm';
import Web3 from 'web3';

import { Investor } from '../../db/entity';

export const encodeWallets = async () => {
  const entityManager = getManager();
  const data = await entityManager.query('SELECT * FROM investor');

  await Promise.all(
    data.map(async (anInvestor) => {
      if (Web3.utils.isAddress(anInvestor.wallet)) {
        await getRepository(Investor).update(anInvestor.id, anInvestor as Investor);
      }
    }),
  );
};
