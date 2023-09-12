import { Repository, getRepository } from 'typeorm';
import { Nft } from '../../db/entity';

class NftModel {
  async create(nft) {
    const instance = await getRepository(Nft).create(nft);
    return instance;
  }
}

export const nftModel = new NftModel();
