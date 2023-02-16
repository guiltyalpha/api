import { CalculatedRuleDto } from '../types/interfaces/loyaltyProjectTokensEarnRuleDto';
import { loyaltyProjectTokensEarnRuleModel } from '../../db/models/loyaltyProjectTokensEarnRuleModel';

export const calculateProfitTable = async (alTokensAmountReward: number): Promise<CalculatedRuleDto[]> => {
  const response: CalculatedRuleDto[] = [];
  const rules = await loyaltyProjectTokensEarnRuleModel.getAll();
  if (rules) {
    rules.forEach((rule) => {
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
      if (alTokensAmountReward) {
        calculatedRule.tokenAmount = parseFloat((alTokensAmountReward * (rule.profit / 100)).toFixed(2));
        calculatedRule.rewardPerPlace = parseFloat((calculatedRule.tokenAmount / numberOfPlces).toFixed(2));
      }
      response.push(calculatedRule);
    });
  }

  return response;
};
