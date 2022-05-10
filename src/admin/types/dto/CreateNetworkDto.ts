import { Expose } from 'class-transformer';
import { IsNumber, IsString } from 'class-validator';
import { Project } from '../../../db/entity/Project';

export class CreateNetworkDto {
  @Expose()
  @IsString()
  networkName!: Project['network'];

  @Expose()
  @IsNumber()
  chainId!: number;

  @Expose()
  @IsString()
  icon!: string;

  @Expose()
  @IsString()
  rpcUrl!: string;

  @Expose()
  @IsString()
  blockExplorer!: string;

  @Expose()
  @IsString()
  currencySymbol!: string;
}
