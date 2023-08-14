import { getRepository } from 'typeorm';
import { LoyaltyReward } from '../../src/db/entity';

export const populateLoyaltyRewards = async () => {
  const loyaltyRewardRepository = getRepository(LoyaltyReward);

  const rewards = [
    {
      amount: 100,
      isClaimable: true,
      description: 'Reward 1 Description',
      startPlace: 1,
      endPlace: 10,
      loyaltyProjectId: 1, // Reference to the existing LoyaltyProject ID
      tokenId: 1, // Reference to the existing Token ID
    },
    {
      amount: 50,
      isClaimable: false, // This reward is not yet claimable
      description: 'Reward 2 Description',
      startPlace: 11,
      endPlace: 20,
      loyaltyProjectId: 1,
      tokenId: 2, // Refers to a different token
    },
    {
      amount: 25,
      isClaimable: true,
      description: 'Reward 3 Description for a special event',
      startPlace: 21,
      endPlace: 21, // This reward is only for the 21st place (e.g., a special prize)
      loyaltyProjectId: 2, // Refers to another LoyaltyProject
      tokenId: 3,
    },
  ];

  for (const reward of rewards) {
    const loyaltyReward = loyaltyRewardRepository.create(reward as LoyaltyReward);
    await loyaltyRewardRepository.save(loyaltyReward);
  }
};
