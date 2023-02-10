export const getPointsPerActivity = (points: number, cap: number) => {
  if (cap > 0.8) return 0;
  return Number((points - points * cap).toFixed(3));
};
