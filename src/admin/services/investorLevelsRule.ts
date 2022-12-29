import { getRepository } from 'typeorm';

import { InvestorLevelsRule } from '../../db/entity/';

import { CreateOrReplaceInvestorLevelsRuleDto, InvestorLevelsRuleDto } from '../types/dto/InvestorLevelsRuleDto';

import { WrongParameterError } from '../errors';

export const getLInvestorLevelsRules = async () => {
  return await getRepository(InvestorLevelsRule).find();
};

export const createOrReplaceLInvestorLevelsRule = async (createRulesDto: CreateOrReplaceInvestorLevelsRuleDto) => {
  await getRepository(InvestorLevelsRule).clear();
  validateRules(createRulesDto.rules);
  for (const rule of createRulesDto.rules) {
    await getRepository(InvestorLevelsRule).insert(rule);
  }

  return await getRepository(InvestorLevelsRule).find();
};

const validateRules = async (rules: InvestorLevelsRuleDto[]) => {
  rules.forEach((rule, index) => {
    const wrongOrderRule = rules.find((innerRule, innerIndex) => {
      return innerIndex > index && rule.tokensFrom > innerRule.tokensFrom;
    });
    if (wrongOrderRule) throw new WrongParameterError(`Wrong Order Rule`);
  });
};
