export class ReferralRanksRuleDto {
  name!: string;
  tokensFrom!: number;
  tokensTo!: number;
  profit!: number;
}

export class CreateOrReplaceReferralRanksRuleDto {
  rules!: ReferralRanksRuleDto[];
}
