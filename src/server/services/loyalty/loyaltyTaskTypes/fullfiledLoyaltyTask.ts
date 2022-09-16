import { bodyValidator } from './bodyValidator';

import { LoyaltyTask } from '../../../../db/entity';
import { FullfiledLoyaltyTaskDto } from '../../../types/dto/loyalty/FullfiledLoyaltyTaskDto';
import { FullfiledLoyaltyTaskBody } from '../../../../db/entity/interfaces/loyalty';

export const isFullfiledLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, body: any) => {
  const { answer } = await bodyValidator(FullfiledLoyaltyTaskDto, body);

  const loyaltyBody = loyaltyTask.body as FullfiledLoyaltyTaskBody;

  return isAnswerCorrect(loyaltyBody.answers, answer);
};

const isAnswerCorrect = (answers, anAnswer) => {
  return answers.map((anAnswer) => anAnswer.toLowerCase()).includes(anAnswer.toLowerCase());
};
