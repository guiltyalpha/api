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
    for (const item of suggestions) {
      if (item.email) {
        try {
          const decrypted = decryptData(item.email);
          item.email = decrypted;
          await getRepository(Suggestion).save(suggestions);
          console.log(`Suggestion with id: ${item.id} email was decrypted to ${decrypted}`);
        } catch (error) {
          console.log(
            `There was an unknown error in decryption or this email was already decrypted id: ${item.id}, email: ${item.email}`,
          );
        }
      }
    }

    return getRepository(Suggestion).find();
  }
}

export const suggestionsModel = new SuggestionsModel();
