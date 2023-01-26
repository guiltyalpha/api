import { LoyaltyProjectTokensEarnRule } from '../../../db/entity/';
import { loyaltyProjectTokensEarnRuleModel } from '../../../db/models/loyaltyProjectTokensEarnRuleModel';

import { WrongParameterError } from '../../errors';
import { CreateOrReplaceProjectTokensEarnRule } from '../../types/dto/loyalty/LoyaltyProjectTokensEarnRuleDto';

export const getLoyaltyProjectTokensEarnRules = async () => {
  const rules = await loyaltyProjectTokensEarnRuleModel.getAll();
  return rules;
};

export const createOrReplaceProjectTokensEarnRule = async (createRulesDto: CreateOrReplaceProjectTokensEarnRule) => {
  validateRules(createRulesDto);

  loyaltyProjectTokensEarnRuleModel.removeAll();
  for (const rule of createRulesDto.rules) {
    await loyaltyProjectTokensEarnRuleModel.insert(rule);
  }

  const rules = await loyaltyProjectTokensEarnRuleModel.getAll();
  return rules;
};

export const deleteLoyaltyProjectTokensEarnRules = (
  loyaltyProjectTokensEarnRuleId: LoyaltyProjectTokensEarnRule['id'],
) => {
  return loyaltyProjectTokensEarnRuleModel.remove({ id: loyaltyProjectTokensEarnRuleId });
};

const validateRules = (createLoyaltyProjectTokensEarnRule: CreateOrReplaceProjectTokensEarnRule) => {
  let sumProfit = 0;
  createLoyaltyProjectTokensEarnRule.rules.forEach((rule) => {
    sumProfit += rule.profit;
    if (rule.startPlace > rule.endPlace)
      throw new WrongParameterError(`endPlace (${rule.endPlace}) cant be less then startPlace(${rule.startPlace})`);
  }, 0);
  if (sumProfit < 100) throw new WrongParameterError(`The total profit should be - 100`);
  if (sumProfit > 100) throw new WrongParameterError(`The total profit cannot be more than 100`);
};
