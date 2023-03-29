export const getPointsPerActivity = (points: number, cap: number) => {
  if (cap > 0.75) return 0;
  return Number((points * (1.3 * Math.exp(-2 * cap) - 0.3)).toFixed(3));
};
