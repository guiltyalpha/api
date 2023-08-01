import { TokenType } from './loyalty';

export class CreateTokenDto {
  symbol!: string;
  name!: string;
  logo?: string;
  investorId?: number;
  type!: TokenType;
}
