import { getRepository } from 'typeorm';

import { ReferralRanksRule } from '../../db/entity/';

import { CreateOrReplaceReferralRanksRuleDto, ReferralRanksRuleDto } from '../types/dto/ReferralRanksRuleDto';

import { WrongParameterError } from '../errors';

export const getReferralRanksRules = async () => {
  return await getRepository(ReferralRanksRule).find();
};

export const createOrReplaceLReferralRanksRule = async (createRulesDto: CreateOrReplaceReferralRanksRuleDto) => {
  await getRepository(ReferralRanksRule).clear();
  validateRules(createRulesDto.rules);
  for (const rule of createRulesDto.rules) {
    await getRepository(ReferralRanksRule).insert(rule);
  }

  return await getRepository(ReferralRanksRule).find();
};

const validateRules = async (rules: ReferralRanksRuleDto[]) => {
  rules.forEach((rule, index) => {
    const wrongOrderRule = rules.find((innerRule, innerIndex) => {
      return innerIndex > index && rule.tokensFrom > innerRule.tokensFrom;
    });
    if (wrongOrderRule) throw new WrongParameterError(`Wrong Order Rule`);
  });
};
