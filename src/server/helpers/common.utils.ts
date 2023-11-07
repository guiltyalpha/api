export const fixNumber = (rawNum: string | number): number => {
  const num = +rawNum;
  return Number.isInteger(num) ? num : +num.toFixed(2);
};

export const exponentToNumber = (exponentNumber: number) => {
  let exponentString = String(exponentNumber);
  if (Math.abs(exponentNumber) < 1.0) {
    const e = parseInt(exponentNumber.toString().split('e-')[1]);
    if (e) {
      exponentNumber *= Math.pow(10, e - 1);

      exponentString = '0.' + new Array(e).join('0') + exponentNumber.toString().substring(2);
    }
  } else {
    let e = parseInt(exponentNumber.toString().split('+')[1]);
    if (e > 20) {
      e -= 20;
      exponentNumber /= Math.pow(10, e);
      exponentString += new Array(e + 1).join('0');
    }
  }
  return exponentString;
};
