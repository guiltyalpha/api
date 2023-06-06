import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';
import { Investor } from '../entity';
import { walletUserModel } from '../models';

@EventSubscriber()
export class InvestorSubscriber implements EntitySubscriberInterface<Investor> {
  listenTo() {
    return Investor;
  }

  afterLoad(entity: Investor): void | Promise<any> {
    entity.wallet = entity.walletUser?.address || null;
  }

  async afterInsert(event: InsertEvent<Investor>) {
    const investor = event.entity;

    if (!investor.wallet && investor.walletUser) {
      await walletUserModel.deleteById(investor.walletUser.id);
    } else if (investor.wallet && investor.walletUser) {
      await walletUserModel.createOrUpdate({ ...investor.walletUser, address: investor.wallet });
    } else if (investor.wallet) {
      await walletUserModel.createOrUpdate({ address: investor.wallet, investorId: investor.id, isAuth: false });
    }
  }

  async beforeUpdate(event: UpdateEvent<Investor>) {
    const investor = event.databaseEntity;

    if (!investor.wallet && investor.walletUser) {
      await walletUserModel.deleteById(investor.walletUser.id);
    } else if (investor.wallet && investor.walletUser) {
      await walletUserModel.createOrUpdate({ ...investor.walletUser, address: investor.wallet });
    } else if (investor.wallet) {
      await walletUserModel.createOrUpdate({ address: investor.wallet, investorId: investor.id, isAuth: false });
    }
  }
}
