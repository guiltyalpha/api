export class LoyaltyProjectTokensEarnRuleDto {
  startPlace!: number;
  endPlace!: number;
  profit!: number;
}

export class CreateLoyaltyProjectTokensEarnRuleDto {
  rules!: LoyaltyProjectTokensEarnRuleDto[];
}

export class ReplaceLoyaltyProjectTokensEarnRuleDto {
  rules!: LoyaltyProjectTokensEarnRuleDto[];
}

export class CalculatedRuleDto {
  place!: string;
  startPlace!: number;
  endPlace!: number;
  profit!: number;
  numberOfPlces!: number;
  rewardPerPlace!: number;
  tokenAmount!: number;
}
