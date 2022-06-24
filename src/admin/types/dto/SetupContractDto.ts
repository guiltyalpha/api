import { Expose } from 'class-transformer';
import { IsIn, IsString } from 'class-validator';

export class SetupContractDto {
  @Expose()
  @IsString()
  @IsIn(['ERC20', 'ERC721'])
  tokenTypeForSale!: 'ERC20' | 'ERC721';

  @Expose()
  @IsString()
  @IsIn(['BSC_TEST', 'RINKEBY', 'FUJI'])
  network!: 'BSC_TEST' | 'RINKEBY' | 'FUJI';
}
