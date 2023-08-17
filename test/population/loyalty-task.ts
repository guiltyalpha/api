import { getRepository } from 'typeorm';
import { LoyaltyProject, LoyaltyTask } from '../../src/db/entity';
import { LoyaltyTaskType } from '../../src/db/types/interfaces/loyalty';

export const populateLoyaltyTasks = async () => {
  const loyaltyTaskRepository = getRepository(LoyaltyTask);
  const loyaltyProjectRepository = getRepository(LoyaltyProject);
  const loyaltyProjects = await loyaltyProjectRepository.find({});

  const tasks = [
    {
      title: 'Task 1 Title',
      points: 100,
      localizationId: 'localizationId1',
      startAt: new Date(),
      endAt: new Date(),
      type: LoyaltyTaskType.VisitLink, // Update to the correct type
      body: {
        /* LoyaltyTaskBody properties */
      },
      sortOrder: 1,
      required: true,
      loyaltyProjectId: loyaltyProjects[0].id, // Reference to the existing LoyaltyProject ID
    },
    {
      title: 'Task 2 Title',
      points: 200,
      localizationId: null, // This task doesn't have a localization ID
      startAt: null, // This task doesn't have a start date
      endAt: new Date(),
      type: LoyaltyTaskType.ImageUpload, // Update to the correct type
      body: {
        /* Different LoyaltyTaskBody properties */
      },
      sortOrder: 2,
      required: false,
      loyaltyProjectId: loyaltyProjects[1].id,
    },
    {
      title: 'Task 3 Title',
      points: 50,
      localizationId: 'localizationId3',
      startAt: new Date(),
      endAt: null, // This task doesn't have an end date
      type: LoyaltyTaskType.TweetTwitter, // Update to the correct type
      body: {
        isOnboardingTask: true,
      },
      sortOrder: 3,
      required: true,
      loyaltyProjectId: loyaltyProjects[2].id, // This task refers to another LoyaltyProject
    },
    {
      title: 'Task 4 Title',
      points: 50,
      localizationId: 'localizationId5',
      startAt: new Date(),
      endAt: null, // This task doesn't have an end date
      type: LoyaltyTaskType.TweetTwitter, // Update to the correct type
      body: {
        isOnboardingTask: true,
      },
      sortOrder: 3,
      required: true,
      loyaltyProjectId: loyaltyProjects[2].id, // This task refers to another LoyaltyProject
    },
  ];

  for (const task of tasks) {
    const loyaltyTasks = loyaltyTaskRepository.create(task as LoyaltyTask);
    await loyaltyTaskRepository.save(loyaltyTasks);
  }
};
