import { getRepository } from 'typeorm';
import { WalletUser } from '../entity';

export class WalletUserModel {
  createOrUpdate(data: Partial<WalletUser>) {
    return getRepository(WalletUser).save(data);
  }

  deleteById(id: number) {
    return getRepository(WalletUser).delete({ id });
  }
}
export const walletUserModel = new WalletUserModel();
