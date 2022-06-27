import { Expose } from 'class-transformer';
import { IsNumber, IsString } from 'class-validator';
import { Network } from '../../../db/entity/Network';

export class CreateNetworkDto {
  @Expose()
  @IsString()
  networkName!: Network['networkName'];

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

export class UpdateNetworkDto {
  @Expose()
  @IsString()
  networkName!: Network['networkName'];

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
