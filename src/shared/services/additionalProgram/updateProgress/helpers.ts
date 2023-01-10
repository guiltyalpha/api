import { LoyaltyProjectProgress } from '../../../../db/entity';
import { AdditionalProgram, CompletedLoyaltyTask } from '../../../interfaces/loyalty';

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

export const groupProgressByWallet = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  const progressGropedByWallet: { wallet: string; loyaltyProjectProgress: LoyaltyProjectProgress[] }[] = [];

  loyaltyProjectProgress.forEach((lpp) => {
    const isInGropedList = progressGropedByWallet.find((pgw) => pgw.wallet === lpp.investor.wallet);
    if (isInGropedList) {
      isInGropedList.loyaltyProjectProgress.push(lpp);
      return;
    }

    progressGropedByWallet.push({
      wallet: lpp.investor.wallet,
      loyaltyProjectProgress: [lpp],
    });
  });

  return progressGropedByWallet;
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
