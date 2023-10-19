import { LoyaltyTask } from '../../../../../db/entity';
import { QuizLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';

export const isQuizLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask, requestBody) => {
  const body = loyaltyTask.body as QuizLoyaltyTaskBody;

  try {
    if (body?.regex && !new RegExp(body.regex).test(requestBody.answer)) {
      return {
        status: false,
        answer: requestBody.answer,
      };
    }
  } catch (e) {
    console.log('Error isQuizLoyaltyTask in regex', e);
  }

  const isValid = (loyaltyTask.body as QuizLoyaltyTaskBody).answers
    .map((a) => a.toLowerCase())
    .includes(requestBody.answer.toLowerCase());

  if (isValid) {
    return { status: true, answer: requestBody.answer };
  }

  return {
    status: false,
    answer: requestBody.answer,
  };
};
