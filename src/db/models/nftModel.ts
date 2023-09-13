import { Repository, getRepository } from 'typeorm';
import { Nft } from '../../db/entity';

class NftModel {
  async create(nft) {
    const instance = await getRepository(Nft).create(nft);
    return instance;
  }

  async getByParams(criteria) {
    return await getRepository(Nft).findOne({
      where: criteria,
    });
  }
}

export const nftModel = new NftModel();
