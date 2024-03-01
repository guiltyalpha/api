import { getRepository } from 'typeorm';
import { Nft } from '../../db/entity';

class NftModel {
  save(nft: Partial<Nft>) {
    return getRepository(Nft).save(nft);
  }

  saveMany(nfts: Partial<Nft>[]) {
    return getRepository(Nft).save(nfts);
  }

  async getAll() {
    return await getRepository(Nft).find({});
  }

  async getByParams(criteria: Partial<Nft>) {
    return await getRepository(Nft).findOne({
      where: criteria,
      relations: ['contract'],
    });
  }
}

export const nftModel = new NftModel();
