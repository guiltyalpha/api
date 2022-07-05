import { Network } from '../../../db/entity/Network';

export class CreateNetworkDto {
  networkName!: Network['networkName'];
  chainId!: number;
  icon!: string;
  rpcUrl!: string;
  blockExplorer!: string;
  currencySymbol!: string;
}

export class UpdateNetworkDto {
  networkName?: Network['networkName'] | null;
  chainId?: number | null;
  icon?: string | null;
  rpcUrl?: string | null;
  blockExplorer?: string | null;
  currencySymbol?: string | null;
}
