import { TokenType } from './loyalty';

export class CreateTokenDto {
  symbol!: string;
  name!: string;
  logo?: string;
  investorId?: number;
  type!: TokenType;
}

export enum TokenStandardDto {
  ERC20 = 'erc20',
  ERC721 = 'erc721',
  ERC1155 = 'erc1155',
}
