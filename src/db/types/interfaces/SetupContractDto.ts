import { Network } from '../../entity/Network';

export class SetupContractDto {
  tokenTypeForSale!: 'ERC20' | 'ERC721';

  network!: Network['name'];
}
