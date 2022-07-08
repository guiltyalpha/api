export const createHeroSection = (projectId: number) => {
  return {
    image: 'demo.jpeg',
    description: 'hero project',
    projectId,
    priorityNumber: 1,
  };
};

export const updateHeroSection = (priorityNumber: number) => {
  return {
    image: 'Updated.jpeg',
    description: 'Updated project',
    priorityNumber,
  };
};
