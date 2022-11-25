import { getRepository } from 'typeorm';

import { Suggestion } from '../../../../../db/entity';
import { bodyValidator } from '../../../../../shared/helpers/bodyValidator';
import { CompletedSuggestionLoyaltyTaskDto } from '../../../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';

export const isSuggestionLoyaltyTask = async (requestedBody: any) => {
  const dataDto = await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  const suggestion = new Suggestion();

  suggestion.description = dataDto.description;
  suggestion.email = dataDto.email;

  await getRepository(Suggestion).save(suggestion);
};
