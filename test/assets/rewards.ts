export const createRewards = (loyaltyProjectId) => {
  return [
    { startPlace: 1, endPlace: 1, whitelisting: true, loyaltyProjectId },
    { startPlace: 2, endPlace: 3, whitelisting: false, loyaltyProjectId },
    { startPlace: 4, endPlace: 5, whitelisting: false, loyaltyProjectId },
  ];
};
