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
    {
      title: 'token',
      points: 5,
      localizationId: 'localizationId5',
      startAt: new Date(),
      endAt: null, // This task doesn't have an end date
      type: LoyaltyTaskType.Token, // Update to the correct type
      body: {
        address: '0x509ee0d083ddf8ac028f2a56731412edd63223b9',
        chainId: '0x5',
        description: '<p>Hold at least 1 CUSTOM ERC20 Token and get your points!</p>',
        minTokenAmount: 1,
      },
      sortOrder: 3,
      required: true,
      loyaltyProjectId: loyaltyProjects[2].id, // This task refers to another LoyaltyProject
    },
    {
      title: 'nft',
      points: 5,
      localizationId: 'localizationId5',
      startAt: new Date(),
      endAt: null, // This task doesn't have an end date
      type: LoyaltyTaskType.NFT, // Update to the correct type
      body: {
        address: '0xf17d2a69eb1ddbe5e725ea82291f7c62296978bc',
        chainId: '0x5',
        standard: 'ERC721',
        description: '<p>Hold at least 1 CUSTOM NFTs and get your points!</p>',
        minTokenAmount: 1,
      },
      sortOrder: 3,
      required: true,
      loyaltyProjectId: loyaltyProjects[2].id, // This task refers to another LoyaltyProject
    },
    {
      title: 'blockchainUser',
      points: 5,
      localizationId: 'localizationId5',
      startAt: new Date(),
      endAt: null, // This task doesn't have an end date
      type: LoyaltyTaskType.BlockchainUser, // Update to the correct type
      body: {
        chainId: '0x5',
        description: '<p>Make more than 5 transactions in Ethereum blockchain and get your points!</p>',
        minTransactions: 5,
      },
      sortOrder: 3,
      required: true,
      loyaltyProjectId: loyaltyProjects[2].id, // This task refers to another LoyaltyProject
    },
    {
      title: 'nativeHolder',
      points: 5,
      localizationId: 'localizationId5',
      startAt: new Date(),
      endAt: null, // This task doesn't have an end date
      type: LoyaltyTaskType.NativeHolder, // Update to the correct type
      body: {
        chainId: '0x5',
        minValue: 1,
        description: '<p>Hold more than 1 Goerli ETH on your wallet and get your points!</p>',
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
