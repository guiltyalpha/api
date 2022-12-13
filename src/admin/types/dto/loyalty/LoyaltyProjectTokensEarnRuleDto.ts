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
