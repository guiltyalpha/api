export const getPointsPerActivity = (points: number, cap: number) => {
  if (cap > 0.8) return 0;
  return Number((points * (1.6 * Math.exp(-2.4 * cap) - 0.17)).toFixed(3));
};
