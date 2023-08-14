import { getRepository } from 'typeorm';
import { Investor } from '../../src/db/entity'; // Assuming the Investor class is in this path. Adjust accordingly.

export const populateInvestor = async () => {
  const investorRepository = getRepository(Investor);

  const investor = await investorRepository.save({
    wallet: 'testWallet',
    username: 'testUsername',
  });
};
