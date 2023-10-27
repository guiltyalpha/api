import { investorLevelsRuleModel } from '../../db/models/investorLevelsRuleModel';

import {
  CreateOrReplaceInvestorLevelsRuleDto,
  InvestorLevelsRuleDto,
} from '../../db/types/interfaces/InvestorLevelsRuleDto';

import { WrongParameterError } from '../errors';

export const getInvestorLevelsRules = async () => {
  return await investorLevelsRuleModel.getAll();
};

export const createOrReplaceInvestorLevelsRule = async (createRulesDto: CreateOrReplaceInvestorLevelsRuleDto) => {
  await investorLevelsRuleModel.removeAll();
  validateRules(createRulesDto.rules);
  for (const rule of createRulesDto.rules) {
    await investorLevelsRuleModel.insert(rule);
  }

  return await investorLevelsRuleModel.getAll();
};

const validateRules = async (rules: InvestorLevelsRuleDto[]) => {
  rules.forEach((rule, index) => {
    const wrongOrderRule = rules.find((innerRule, innerIndex) => {
      return innerIndex > index && rule.tokensFrom > innerRule.tokensFrom;
    });
    if (wrongOrderRule) throw new WrongParameterError(`Wrong Order Rule`);
  });
};
