import { TokenType } from '../../../db/types/interfaces/loyalty';

export class CreateTokenDto {
  symbol!: string;
  name!: string;
  logo?: string;
  investorId?: number;
  type!: TokenType;
}

export class UpdateTokenDto {
  symbol?: string;
  name?: string;
  logo?: string;
  investorId?: number;
}
