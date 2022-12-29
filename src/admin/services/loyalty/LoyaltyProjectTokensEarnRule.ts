import { getRepository } from 'typeorm';

import { LoyaltyProject, LoyaltyProjectTokensEarnRule } from '../../../db/entity/';

import { WrongParameterError } from '../../errors';
import {
  CreateLoyaltyProjectTokensEarnRuleDto,
  ReplaceLoyaltyProjectTokensEarnRuleDto,
  LoyaltyProjectTokensEarnRuleDto,
  CalculatedRuleDto,
} from '../../types/dto/loyalty/LoyaltyProjectTokensEarnRuleDto';
import { getLoyaltyProject } from './loyaltyProject';

export const getLoyaltyProjectTokensEarnRules = async (loyaltyProjectId: LoyaltyProject['id']) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const rules = await getRepository(LoyaltyProjectTokensEarnRule).find({
    where: {
      loyaltyProjectId,
    },
  });

  const response = calculateProfitTable(rules, loyaltyProject.tokensAmount);

  return response;
};

export const createLoyaltyProjectTokensEarnRule = async (
  loyaltyProjectId: LoyaltyProject['id'],
  createRulesDto: CreateLoyaltyProjectTokensEarnRuleDto,
) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  validateRules(createRulesDto);
  for (const rule of createRulesDto.rules) {
    const loyaltyProjectTokensEarnRule = dataToLoyaltyProjectTokensEarnRule(loyaltyProjectId, rule);

    await getRepository(LoyaltyProjectTokensEarnRule).save(loyaltyProjectTokensEarnRule);
  }

  const savedloyaltyProjectTokensEarnRules = await getRepository(LoyaltyProjectTokensEarnRule).find({
    where: { loyaltyProjectId: loyaltyProjectId },
  });
  const response = calculateProfitTable(savedloyaltyProjectTokensEarnRules, loyaltyProject.tokensAmount);
  return response;
};

export const replaceLoyaltyProjectTokensEarnRule = async (
  loyaltyProjectId: LoyaltyProject['id'],
  replaceRulesDto: ReplaceLoyaltyProjectTokensEarnRuleDto,
) => {
  await getRepository(LoyaltyProjectTokensEarnRule).delete({ loyaltyProjectId });
  const responce = createLoyaltyProjectTokensEarnRule(loyaltyProjectId, replaceRulesDto);
  return responce;
};
export const deleteLoyaltyProjectTokensEarnRules = (loyaltyProjectId: LoyaltyProject['id']) => {
  return getRepository(LoyaltyProjectTokensEarnRule).delete({ loyaltyProjectId });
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

const dataToLoyaltyProjectTokensEarnRule = (
  loyaltyProjectId: LoyaltyProject['id'],
  data: LoyaltyProjectTokensEarnRuleDto,
) => {
  const loyaltyProjectTokensEarnRule = new LoyaltyProjectTokensEarnRule();
  loyaltyProjectTokensEarnRule.profit = data.profit;
  loyaltyProjectTokensEarnRule.startPlace = data.startPlace;
  loyaltyProjectTokensEarnRule.endPlace = data.endPlace;
  loyaltyProjectTokensEarnRule.loyaltyProjectId = loyaltyProjectId;
  return loyaltyProjectTokensEarnRule;
};

export const calculateProfitTable = (
  rules: LoyaltyProjectTokensEarnRule[],
  tokensAmount?: number,
): CalculatedRuleDto[] => {
  const response: CalculatedRuleDto[] = [];

  rules.forEach((rule) => {
    let place;
    if (rule.startPlace === rule.endPlace) {
      place = `${rule.startPlace}`;
    } else {
      place = `${rule.startPlace}-${rule.endPlace}`;
    }
    const numberOfPlces = rule.endPlace - rule.startPlace + 1;
    const rewardPerPlace = parseInt((rule.profit / numberOfPlces).toFixed(2));

    const calculatedRule = {
      place,
      profit: rule.profit,
      numberOfPlces,
      rewardPerPlace,
      tokenAmount: 0,
      startPlace: rule.startPlace,
      endPlace: rule.endPlace,
    };
    if (tokensAmount) {
      calculatedRule.tokenAmount = parseInt((tokensAmount * (rewardPerPlace / 100)).toFixed(2));
    }
    response.push(calculatedRule);
  });

  return response;
};
