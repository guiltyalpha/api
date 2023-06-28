import { getRepository } from 'typeorm';
import { Suggestion } from '../entity';
import { decryptData } from '../helpers/crypto';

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

  async decryptEmails() {
    const suggestions = await getRepository(Suggestion).find();
    suggestions.forEach((item) => {
      if (item.email) {
        item.email = decryptData(item.email);
      }
    });

    return getRepository(Suggestion).save(suggestions);
  }
}

export const suggestionsModel = new SuggestionsModel();
