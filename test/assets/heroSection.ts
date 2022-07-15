export const createHeroSection = (projectId: number, status?: boolean) => {
  const response = {
    image: 'demo.jpeg',
    description: 'hero project',
    projectId,
    priorityNumber: 1,
  };

  if (status) response['status'] = status;
  return response;
};

export const updateHeroSection = (priorityNumber: number) => {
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
