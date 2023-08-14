import { getConnection, getRepository } from 'typeorm';
import { LoyaltyProject } from '../../src/db/entity'; // Adjust the import path to your structure
import { QuestType } from '../../src/db/types/interfaces/loyalty';
import { dbTruncateAll } from '../testDb';

export const populateLoyaltyProject = async () => {
  const loyaltyProjectRepository = getRepository(LoyaltyProject);

  // Create an instance of LoyaltyProject
  const loyaltyProject = loyaltyProjectRepository.create({
    linkTitle: 'Test Link Title',
    title: 'Test Title',
    projectName: 'Test Project Name',
    backgroundImage: 'test-bg-image.jpg',
    previewImage: 'test-preview-image.jpg',
    description: 'Test Description',
    socialDescription: 'Test Social Description',
    sortOrder: 1,
    startAt: new Date(),
    endAt: new Date(),
    claimingStartAt: new Date(),
    claimingEndAt: new Date(),
    completed: false,
    featured: true,
    preview_img: 'test-preview-img.jpg',
    visible: true,
    threshold: 100,
    eligibleUsersCount: 50,
    projectType: QuestType.Scoreboard,
    // For related entities, you can either create instances of them here
    // or link to existing instances in the database.
    // For this example, I'm leaving them out to keep it simple.
    // loyaltyTasks: [/* instances of LoyaltyTask */],
    // tokensStorageHistories: [/* instances of TokensStorageHistory */],
    // trendingLoyaltyProjects: [/* instances of TrendingLoyaltyProjects */],
    // partnerProjects: [/* instances of PartnerProject */],
    // luckyDrawProgress: [/* instances of LuckyDrawProgress */],
  });

  // Save the instance to the database
  await loyaltyProjectRepository.save(loyaltyProject);
};
