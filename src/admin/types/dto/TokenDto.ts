import { TokenType } from '../../../db/types/interfaces/loyalty';

export class UpdateTokenDto {
  symbol?: string;
  name?: string;
  logo?: string;
  investorId?: number;
}
