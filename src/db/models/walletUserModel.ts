import { getRepository } from 'typeorm';
import { WalletUser } from '../entity';

export class WalletUserModel {
  createOrUpdate(data: Partial<WalletUser>) {
    return getRepository(WalletUser).save(data);
  }

  deleteById(id: number) {
    return getRepository(WalletUser).delete({ id });
  }

  deleteByInvestorId(investorId: number) {
    return getRepository(WalletUser).delete({ investorId });
  }

  getByWallet(wallet: string) {
    return getRepository(WalletUser).findOne({
      where: { address: wallet },
      relations: ['investor', 'investor.twoFactorAuth'],
    });
  }
}
export const walletUserModel = new WalletUserModel();
