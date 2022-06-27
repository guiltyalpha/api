import { Expose } from 'class-transformer';
import { IsIn, IsString } from 'class-validator';
import { Network } from '../../../db/entity/Network';

export class SetupContractDto {
  @Expose()
  @IsString()
  @IsIn(['ERC20', 'ERC721'])
  tokenTypeForSale!: 'ERC20' | 'ERC721';

  @Expose()
  @IsString()
  network!: Network['networkName'];
}
