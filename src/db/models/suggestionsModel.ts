import { getRepository } from 'typeorm';
import { Suggestion } from '../entity';

interface CreateSuggestion {
  loyaltyTaskId: number;
  questProgressId: number;
  investorId: number;
  email: string;
  description: string;
}

class SuggestionsModel {
  create(createSuggestion: CreateSuggestion) {
    const suggestion = getRepository(Suggestion).create(createSuggestion);
    return getRepository(Suggestion).save(suggestion);
  }
}

export const suggestionsModel = new SuggestionsModel();
