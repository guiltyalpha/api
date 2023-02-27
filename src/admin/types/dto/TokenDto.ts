export class CreateTokenDto {
  symbol!: string;
  name!: string;
  logo?: string;
}

export class UpdateTokenDto {
  symbol?: string;
  name?: string;
  logo?: string;
}
