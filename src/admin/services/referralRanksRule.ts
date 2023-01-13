import { referralRanksRuleModel } from '../../db/models/referralRanksRuleModel';

import { CreateOrReplaceReferralRanksRuleDto, ReferralRanksRuleDto } from '../types/dto/ReferralRanksRuleDto';

import { updateReferralRanks } from '../../shared/services/referral/updateReferralRanks';

import { WrongParameterError } from '../errors';

export const getReferralRanksRules = async () => {
  return await referralRanksRuleModel.getAll();
};

export const createOrReplaceReferralRanksRule = async (createRulesDto: CreateOrReplaceReferralRanksRuleDto) => {
  await referralRanksRuleModel.removeAll();
  validateRules(createRulesDto.rules);
  for (const rule of createRulesDto.rules) {
    await referralRanksRuleModel.insert(rule);
  }
  await updateReferralRanks();
  return await referralRanksRuleModel.getAll();
};

const validateRules = async (rules: ReferralRanksRuleDto[]) => {
  rules.forEach((rule, index) => {
    const wrongOrderRule = rules.find((innerRule, innerIndex) => {
      return innerIndex > index && rule.tokensFrom > innerRule.tokensFrom;
    });
    if (wrongOrderRule) throw new WrongParameterError(`Wrong Order Rule`);
  });
};
