import { LoyaltyProjectProgress } from '../../../../../db/entity';
import { AdditionalProgram, CompletedLoyaltyTask } from '../../../../../shared/types/interfaces/loyalty';

export const isNewAdditionalProgramLogic = (aTask: CompletedLoyaltyTask) => {
  return (
    aTask.body &&
    aTask.body.additionalProgram &&
    (typeof aTask.body.additionalProgram.likes !== 'number' ||
      typeof aTask.body.additionalProgram.reTweets !== 'number')
  );
};
export const isOldAdditionalProgramLogic = (aTask: CompletedLoyaltyTask) => {
  return (
    aTask.body &&
    aTask.body.additionalProgram &&
    (typeof aTask.body.additionalProgram.likes === 'number' ||
      typeof aTask.body.additionalProgram.reTweets === 'number')
  );
};

export const groupProgressByInvestor = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  const progressGropedByInvestor: { investorId: number; loyaltyProjectProgress: LoyaltyProjectProgress[] }[] = [];

  loyaltyProjectProgress.forEach((lpp) => {
    const isInGropedList = progressGropedByInvestor.find((pgi) => pgi.investorId === lpp.investorId);
    if (isInGropedList) {
      isInGropedList.loyaltyProjectProgress.push(lpp);
      return;
    }

    progressGropedByInvestor.push({
      investorId: lpp.investorId,
      loyaltyProjectProgress: [lpp],
    });
  });

  return progressGropedByInvestor;
};

export const taskMapperForChecking = (loyaltyProgressId: number, loyaltyTaskId: number, additionalProgram) => {
  return {
    loyaltyProgressId,
    loyaltyTaskId,
    tweetId: additionalProgram.tweetId,
  };
};

export const getPointsPerActivity = (points: number, cap: number) => {
  if (cap > 0.85) return 0;
  return Number((points - points * cap).toFixed(3));
};

export const calculateTaskOldAdditionalPoints = (
  loyaltyTaskPoints: number,
  additionalProgramData: AdditionalProgram,
  additionalProgramResults,
) => {
  const totalLikes = additionalProgramData.pointsPerLike
    ? additionalProgramData.pointsPerLike * additionalProgramResults.likes
    : 0;
  const totalReTweets = additionalProgramData.pointsPerReTweet
    ? additionalProgramData.pointsPerReTweet * additionalProgramResults.reTweets
    : 0;
  return loyaltyTaskPoints + totalLikes + totalReTweets;
};

export const isActiveAdditionalProgram = (aTask: CompletedLoyaltyTask) => {
  if (!aTask.body || !aTask.body.additionalProgram) return false;
  const now = new Date();
  now.setSeconds(0);
  now.setMilliseconds(0);
  return new Date(String(aTask.body.additionalProgram?.additionalProgramEndAt).slice(0, -1)) >= now;
};
