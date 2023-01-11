import { getRepository } from 'typeorm';

import { LoyaltyProjectTokensEarnRule } from '../../../db/entity/';

import { WrongParameterError } from '../../errors';
import {
  CreateLoyaltyProjectTokensEarnRuleDto,
  UpdateLoyaltyProjectTokensEarnRuleDto,
} from '../../types/dto/loyalty/LoyaltyProjectTokensEarnRuleDto';

export const getLoyaltyProjectTokensEarnRules = async () => {
  const rules = await getRepository(LoyaltyProjectTokensEarnRule).find();
  return rules;
};

export const createLoyaltyProjectTokensEarnRule = async (createRulesDto: CreateLoyaltyProjectTokensEarnRuleDto) => {
  const loyaltyProjectTokensEarnRules = await getRepository(LoyaltyProjectTokensEarnRule).findOne({
    where: { totalUsers: createRulesDto.totalUsers },
  });
  if (loyaltyProjectTokensEarnRules)
    throw new WrongParameterError(
      `loyaltyProjectTokensEarnRules with totalUsers ${createRulesDto.totalUsers} already exist`,
    );

  validateRules(createRulesDto);

  const dataLoyaltyProjectTokensEarnRule = dataToLoyaltyProjectTokensEarnRule(createRulesDto);
  const loyaltyProjectTokensEarnRule = await getRepository(LoyaltyProjectTokensEarnRule).save(
    dataLoyaltyProjectTokensEarnRule,
  );

  return loyaltyProjectTokensEarnRule;
};

export const updateLoyaltyProjectTokensEarnRule = async (
  loyaltyProjectTokensEarnRuleId: LoyaltyProjectTokensEarnRule['id'],
  updateRulesDto: UpdateLoyaltyProjectTokensEarnRuleDto,
) => {
  const loyaltyProjectTokensEarnRule = await getRepository(LoyaltyProjectTokensEarnRule).findOne({
    id: loyaltyProjectTokensEarnRuleId,
  });

  if (!loyaltyProjectTokensEarnRule) throw new WrongParameterError(`loyaltyProjectTokensEarnRule  doesn't exist`);

  validateRules(updateRulesDto);

  loyaltyProjectTokensEarnRule.rules = updateRulesDto.rules;
  loyaltyProjectTokensEarnRule.totalUsers = updateRulesDto.totalUsers;

  await getRepository(LoyaltyProjectTokensEarnRule).save(loyaltyProjectTokensEarnRule);

  return loyaltyProjectTokensEarnRule;
};

export const deleteLoyaltyProjectTokensEarnRules = (
  loyaltyProjectTokensEarnRuleId: LoyaltyProjectTokensEarnRule['id'],
) => {
  return getRepository(LoyaltyProjectTokensEarnRule).delete({ id: loyaltyProjectTokensEarnRuleId });
};

const validateRules = (createLoyaltyProjectTokensEarnRule: CreateLoyaltyProjectTokensEarnRuleDto) => {
  let sumProfit = 0;
  createLoyaltyProjectTokensEarnRule.rules.forEach((rule) => {
    sumProfit += rule.profit;
    if (rule.startPlace < rule.endPlace)
      throw new WrongParameterError(`endPlace (${rule.endPlace}) cant be less then startPlace(${rule.startPlace})`);
  }, 0);
  if (sumProfit < 100) throw new WrongParameterError(`The total profit should be - 100`);
  if (sumProfit > 100) throw new WrongParameterError(`The total profit cannot be more than 100`);
};

const dataToLoyaltyProjectTokensEarnRule = (data: CreateLoyaltyProjectTokensEarnRuleDto) => {
  const loyaltyProjectTokensEarnRule = new LoyaltyProjectTokensEarnRule();
  loyaltyProjectTokensEarnRule.rules = data.rules;
  loyaltyProjectTokensEarnRule.totalUsers = data.totalUsers;
  return loyaltyProjectTokensEarnRule;
};
