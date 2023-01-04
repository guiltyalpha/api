import { getRepository } from 'typeorm';
import { LoyaltyProjectTokensEarnRule } from '../../../db/entity/';
import { CalculatedRuleDto } from '../../types/interfaces/loyaltyProjectTokensEarnRuleDto';

export const calculateProfitTable = async (tokensAmount: number, totalUsers: number): Promise<CalculatedRuleDto[]> => {
  const response: CalculatedRuleDto[] = [];
  const rules = await getRepository(LoyaltyProjectTokensEarnRule).find({ order: { totalUsers: 'ASC' } });
  let ruleTable = rules.find((rule) => {
    rule.totalUsers >= totalUsers;
  });

  ruleTable = ruleTable ? ruleTable : rules[rules.length - 1];

  if (ruleTable) {
    ruleTable.rules.forEach((rule) => {
      let place;
      if (rule.startPlace === rule.endPlace) {
        place = `${rule.startPlace}`;
      } else {
        place = `${rule.startPlace}-${rule.endPlace}`;
      }
      const numberOfPlces = rule.endPlace - rule.startPlace + 1;

      const calculatedRule = {
        place,
        profit: rule.profit,
        numberOfPlces,
        rewardPerPlace: 0,
        tokenAmount: 0,
        startPlace: rule.startPlace,
        endPlace: rule.endPlace,
      };
      if (tokensAmount) {
        calculatedRule.tokenAmount = parseInt((tokensAmount * (rule.profit / 100)).toFixed(2));
        calculatedRule.rewardPerPlace = parseInt((calculatedRule.tokenAmount / numberOfPlces).toFixed(2));
      }
      response.push(calculatedRule);
    });
  }

  return response;
};
