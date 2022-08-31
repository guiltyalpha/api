import { Network } from '../../../db/entity/Network';

export class CreateNetworkDto {
  networkName!: Network['networkName'];
  chainId!: number;
  icon!: string;
  rpcUrl!: string;
  blockExplorerName!: string;
  blockExplorerUrl!: string;
  currencyName!: string;
  currencySymbol!: string;
  currencyDecimals!: number;
  isTestNet!: boolean;
}

export class UpdateNetworkDto {
  networkName?: Network['networkName'] | null;
  chainId?: number | null;
  icon?: string | null;
  rpcUrl?: string | null;
  blockExplorerName!: string | null;
  blockExplorerUrl!: string | null;
  currencyName!: string | null;
  currencySymbol!: string | null;
  currencyDecimals!: number | null;
  isTestNet!: boolean | null;
}
