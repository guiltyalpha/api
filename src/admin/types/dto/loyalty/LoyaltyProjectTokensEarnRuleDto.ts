class LoyaltyProjectTokensEarnRuleDto {
  startPlace!: number;
  endPlace!: number;
  profit!: number;
}

export class CreateLoyaltyProjectTokensEarnRuleDto {
  [x: string]: any;
  rules!: LoyaltyProjectTokensEarnRuleDto[];
  loyaltyProjectId?: string | null;
}

export class ReplaceLoyaltyProjectTokensEarnRuleDto {
  rules!: LoyaltyProjectTokensEarnRuleDto[];
}
