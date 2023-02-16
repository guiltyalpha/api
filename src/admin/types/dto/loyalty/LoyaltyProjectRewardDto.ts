export class TokenAmount {
  id!: number;
  amount!: number;
}

export class CreateOrReplaceRewardsDto {
  startPlace!: number;
  endPlace!: number;
  tokens!: TokenAmount[];
  whitelistng?: boolean | undefined;
}
