export const loyaltyProjectProgressTemplate = (investor, loyaltyProject, earnedPoints) => {
  return {
    investor,
    loyaltyProject,
    earnedPoints,
    completedLoyaltyTasks: [],
  };
};

export const earnedPoints = {
  mainInvestor: 1001,
  a1Investor: 100,
  a2Investor: 100,
  a3Investor: 1000,
  b1a1Investor: 500,
  b2a1Investor: 500,
  b3a1Investor: 500,
  b1a2Investor: 500,
  b2a2Investor: 500,
  b3a2Investor: 500,
  b3a3Investor: 1000,
};
