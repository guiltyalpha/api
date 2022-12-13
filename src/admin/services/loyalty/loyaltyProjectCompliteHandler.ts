import { getRepository } from 'typeorm';
import { LoyaltyProject, TokensStorage, TokensStorageHistory } from '../../../db/entity';

import { calculateProfitTable } from './LoyaltyProjectTokensEarnRule';

export const handleCompletedLoyaltyProjects = async () => {
  const loyaltyProjects = await getRepository(LoyaltyProject)
    .createQueryBuilder('loyaltyProject')
    .where('loyaltyProject.endAt <= now()')
    .andWhere('loyaltyProject.tokenId is not null')
    .andWhere('loyaltyProject.tokensAmount > 0')
    .andWhere('loyaltyProject.complited = :handled', { handled: false })
    .leftJoinAndSelect('loyaltyProject.loyaltyProjectTokensEarnRules', 'lptr')
    .leftJoinAndSelect('loyaltyProject.loyaltyProjectProgresses', 'lpp')
    .leftJoinAndSelect('loyaltyProject.token', 't')
    .getMany();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      if (loyaltyProject.token) {
        const scoreBoard = loyaltyProject.loyaltyProjectProgresses.sort((a, b) => b.earnedPoints - a.earnedPoints);
        const rules = calculateProfitTable(loyaltyProject.loyaltyProjectTokensEarnRules, loyaltyProject.tokensAmount);
        for (const rule of rules) {
          const loyaltyProjectProgresses = scoreBoard.filter(
            (place, index) => index + 1 >= rule.startPlace && index + 1 <= rule.endPlace,
          );
          for (const loyaltyProjectProgress of loyaltyProjectProgresses) {
            let tokenStorage = await getRepository(TokensStorage).findOne({
              where: { investorId: loyaltyProjectProgress.investorId, tokenId: loyaltyProject.token?.id },
            });

            if (!tokenStorage) {
              tokenStorage = new TokensStorage();
              tokenStorage.investorId = loyaltyProjectProgress.investorId;
              tokenStorage.tokenId = loyaltyProject.token?.id;
              tokenStorage.amount = 0;
            }
            tokenStorage.amount += rule.tokenAmount;
            await getRepository(TokensStorage).save(tokenStorage);

            const tokenStorageHistory = new TokensStorageHistory();
            tokenStorageHistory.tokenId = loyaltyProject.token?.id;
            tokenStorageHistory.investorId = loyaltyProjectProgress.investorId;
            tokenStorageHistory.loyaltyProjectId = loyaltyProject.id;
            tokenStorageHistory.amount = rule.tokenAmount;
            await getRepository(TokensStorageHistory).save(tokenStorageHistory);
          }
        }
        loyaltyProject.complited = true;
        await getRepository(LoyaltyProject).save(loyaltyProject);
      }
    }
  }
  return loyaltyProjects;
};
