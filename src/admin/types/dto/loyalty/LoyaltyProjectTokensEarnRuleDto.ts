export class LoyaltyProjectTokensEarnRuleDto {
  startPlace!: number;
  endPlace!: number;
  profit!: number;
}

export class CreateLoyaltyProjectTokensEarnRuleDto {
  totalUsers!: number;
  rules!: LoyaltyProjectTokensEarnRuleDto[];
}

export class UpdateLoyaltyProjectTokensEarnRuleDto {
  totalUsers!: number;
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
