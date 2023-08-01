export const fixNumber = (rawNum: string | number): number => {
  const num = +rawNum;
  return Number.isInteger(num) ? num : +num.toFixed(2);
};
