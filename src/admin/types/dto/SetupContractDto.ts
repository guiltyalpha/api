import { Network } from '../../../db/entity/Network';

export class SetupContractDto {
  tokenTypeForSale!: 'ERC20' | 'ERC721';

  network!: Network['networkName'];
}
