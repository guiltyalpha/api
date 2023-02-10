import { LoyaltyTask } from '../../../../../db/entity';
import { bodyValidator } from '../../../../../shared/helpers/bodyValidator';
import { FulfilledLoyaltyTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';
import { CompletedFulfilledLoyaltyTaskDto } from '../../../../types/dto/loyalty/CompletedFulfilledLoyaltyTaskDto';

export const isFulfilledLoyaltyTask = async (loyaltyTask: LoyaltyTask, body: any) => {
  const { answer } = await bodyValidator(CompletedFulfilledLoyaltyTaskDto, body);

  const loyaltyBody = loyaltyTask.body as FulfilledLoyaltyTaskBody;

  return isAnswerCorrect(loyaltyBody.answers, answer);
};

const isAnswerCorrect = (answers, anAnswer) => {
  return answers.map((anAnswer) => anAnswer.toLowerCase()).includes(anAnswer.toLowerCase());
};
