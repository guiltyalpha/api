export class InvestorLevelsRuleDto {
  number!: number;
  tokensFrom!: number;
  tokensTo!: number;
  name!: string;
}

export class CreateOrReplaceInvestorLevelsRuleDto {
  rules!: InvestorLevelsRuleDto[];
}
