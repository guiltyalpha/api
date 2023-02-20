export const createTokenAmountRewards = (rewardsids, tokenId) => {
  return [
    { amount: 100, rewardId: rewardsids[0], tokenId },
    { amount: 50, rewardId: rewardsids[1], tokenId },
    { amount: 10, rewardId: rewardsids[2], tokenId },
  ];
};
