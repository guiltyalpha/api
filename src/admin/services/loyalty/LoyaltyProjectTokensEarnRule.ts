import { getRepository } from 'typeorm';

import { LoyaltyProject, LoyaltyProjectTokensEarnRule } from '../../../db/entity/';

import { WrongParameterError } from '../../errors';
import {
  CreateLoyaltyProjectTokensEarnRuleDto,
  ReplaceLoyaltyProjectTokensEarnRuleDto,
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

  return rules;
};

export const createLoyaltyProjectTokensEarnRule = async (
  loyaltyProjectId: LoyaltyProject['id'],
  createRulesDto: CreateLoyaltyProjectTokensEarnRuleDto,
) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyTask = validateRules(createRulesDto);
  loyaltyTask.loyaltyProjectId = loyaltyProjectId;

  const savedLoyaltyProject = await getRepository(LoyaltyTask).save(loyaltyTask);

  return savedLoyaltyProject.id;
};

// export const updateLoyaltyProjectTokensEarnRule = async (
//   loyaltyProjectId: LoyaltyProject['id'],
//   updateTaskDto: UpdateLoyaltyTaskDto,
// ) => {
//   const loyaltyTask = await getLoyaltyTaskWithBody(loyaltyProjectId, loyaltyTaskId);

//   if (
//     updateTaskDto.type === LoyaltyTaskType.MentionTwitter &&
//     !updateTaskDto.mentionUserId &&
//     updateTaskDto.mentionUserName
//   ) {
//     updateTaskDto.mentionUserId = await getTwitterIdByUsername(updateTaskDto.mentionUserName);
//   }

//   if (updateTaskDto.type === LoyaltyTaskType.FollowTwitter && !updateTaskDto.userId && updateTaskDto.username) {
//     updateTaskDto.userId = await getTwitterIdByUsername(updateTaskDto.username);
//   }
//   if (updateTaskDto.type && updateTaskDto.type !== loyaltyTask.type && !isBodyValid(updateTaskDto))
//     throw new WrongParameterError(`body doesn't have required fields with this type`);

//   const updatedLoyaltyTask = loyaltyTaskMapping(loyaltyTask, { ...loyaltyTask, ...loyaltyTask.body, ...updateTaskDto });

//   return getRepository(LoyaltyProjectTokensEarnRule).save(updatedLoyaltyTask);
// };

// const isBodyValid = (updateTaskDto: UpdateLoyaltyTaskDto) => {
//   if (!updateTaskDto.type) return false;

//   let isValidBody = true;
//   const newBody = bodyMapping(updateTaskDto.type, updateTaskDto);

//   Object.keys(newBody).forEach((aKey) => {
//     if (newBody[aKey] === undefined) isValidBody = false;
//   });

//   return isValidBody;
// };

export const deleteLoyaltyProjectTokensEarnRules = (loyaltyProjectId: LoyaltyProject['id']) => {
  return getRepository(LoyaltyProjectTokensEarnRule).delete({ loyaltyProjectId });
};

const validateRules = (rules: CreateLoyaltyProjectTokensEarnRuleDto) => {
  const sumProfit = rules.reduce((accumulator, rule) => {
    return accumulator + rule.profit;
  }, 0);
  if (sumProfit > 100) throw new WrongParameterError(`The total profit cannot be more than 100`);
};
