import { Repository, getRepository } from 'typeorm';
import { Nft } from '../../db/entity';

class NftModel {
  create(nft: Nft) {
    const repository: Repository<Nft> = getRepository(Nft);
    return repository.save({
      nftId: nft.nftId,
      image: nft.image,
      name: nft.image,
      contractId: nft.contractId,
    });
  }
}

export const nftModel = new NftModel();
