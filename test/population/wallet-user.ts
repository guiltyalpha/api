import { getRepository } from 'typeorm';
import { Investor, WalletUser } from '../../src/db/entity';

export const populateWalletUsers = async () => {
  const walletUserModel = getRepository(WalletUser);
  const investorRepository = getRepository(Investor);
  const investors = await investorRepository.find({});

  const walletUser = [
    {
      address: '0x46f3f125fdda8Af3Cdd4B1254B1872537763fA74',
      isAuth: false,
      createdAt: new Date(),
      investorId: investors[0].id,
    },
  ];

  await walletUserModel.save(walletUser);
};
