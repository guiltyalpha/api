import { TokenType } from './loyalty';

export class CreateTokenDto {
  investorId?: number;
  chainId?: string;
  name: string;
  symbol!: string;
  logo?: string;
  standard?: TokenStandardDto;
  transferable?: boolean;
  type!: TokenType;
}

export enum TokenStandardDto {
  ERC20 = 'erc20',
  ERC721 = 'erc721',
  ERC1155 = 'erc1155',
}
