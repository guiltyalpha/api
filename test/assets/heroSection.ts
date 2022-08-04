interface CreateHeroSectionAsset {
  projectId: number;
  status?: boolean;
  priorityNumber?: number;
}

export const createHeroSection = (heroSectionAsset: CreateHeroSectionAsset) => {
  const base = { image: 'demo.jpeg', description: 'hero project', priorityNumber: 1 };
  const response = {
    ...base,
    ...heroSectionAsset,
  };

  return response;
};

export const failedCreateHeroSection = () => {
  const base = { image: 123, description: 123124, priorityNumber: '1@' };
  const response = {
    ...base,
  };

  return response;
};

export const updateHeroSection = (priorityNumber = 1) => {
  return {
    image: 'Updated.jpeg',
    description: 'Updated project',
    priorityNumber,
  };
};

export const savedHeroSection = (projectId: number, priorityNumber: number, linkTitle: string, projectName: string) => {
  return {
    // createdAt: '2022-07-14T15:52:17.958Z',
    description: 'hero project',
    image: 'https://cnlp-public-dev.s3.amazonaws.com/demo.jpeg',
    linkTitle,
    priorityNumber,
    projectId,
    projectName,
    status: true,
    // updatedAt: '2022-07-14T15:52:17.958Z',
  };
};
