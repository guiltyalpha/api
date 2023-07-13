export class CreateTokenDto {
  symbol!: string;
  name!: string;
  logo?: string;
  investorId?: number;
}

export class UpdateTokenDto {
  symbol?: string;
  name?: string;
  logo?: string;
  investorId?: number;
}
