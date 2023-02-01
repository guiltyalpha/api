export class ReferralRanksRuleDto {
  name!: string;
  tokensFrom!: number;
  profit!: number;
}

export class CreateOrReplaceReferralRanksRuleDto {
  rules!: ReferralRanksRuleDto[];
}
