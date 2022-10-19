import { bodyValidator } from './bodyValidator';

import { LoyaltyTask } from '../../../../db/entity';
import { FulfilledLoyaltyTaskDto } from '../../../types/dto/loyalty/FulfilledLoyaltyTaskDto';
import { FulfilledLoyaltyTaskBody } from '../../../../shared/interfaces/loyalty';

export const isFulfilledLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, body: any) => {
  const { answer } = await bodyValidator(FulfilledLoyaltyTaskDto, body);

  const loyaltyBody = loyaltyTask.body as FulfilledLoyaltyTaskBody;

  return isAnswerCorrect(loyaltyBody.answers, answer);
};

const isAnswerCorrect = (answers, anAnswer) => {
  return answers.map((anAnswer) => anAnswer.toLowerCase()).includes(anAnswer.toLowerCase());
};
