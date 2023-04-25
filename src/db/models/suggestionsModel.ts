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
  async create(createSuggestion: CreateSuggestion) {
    const suggestion = getRepository(Suggestion).create(createSuggestion);
    return getRepository(Suggestion).save(suggestion);
  }

  countByInvestorAndTaskId(investorId: number, loyaltyTaskId: number) {
    return getRepository(Suggestion).count({
      where: {
        loyaltyTaskId,
        investorId,
      },
    });
  }

  getByQuestProgressIdAndLoyaltyTaskId(questProgressId: number, loyaltyTaskId: number) {
    return getRepository(Suggestion).findOne({
      where: {
        questProgressId,
        loyaltyTaskId,
      },
    });
  }
}

export const suggestionsModel = new SuggestionsModel();
