import { getRepository } from 'typeorm';
import { SuggestionLoyaltyTaskBody } from '../../../../shared/interfaces/loyalty/tasks';

import { Suggestion } from '../../../../db/entity';

export const isSuggestionLoyaltyTask = async (body: any) => {
  const loyaltyBody = body as SuggestionLoyaltyTaskBody;
  const suggestion = new Suggestion();

  suggestion.description = loyaltyBody.description;
  suggestion.email = loyaltyBody.email;

  await getRepository(Suggestion).save(suggestion);
};
