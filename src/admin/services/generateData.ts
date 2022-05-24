import { GenerateDataDto } from '../types/dto/GenerateDataDto';

export const calculateDecimalsAndExchangeRate = (data: GenerateDataDto) => {
  const tokenDecimalsOriginal = data.tokenDecimals;

  const tokenMinimum = data.minTokenPart;

  const stablecoinDecimalsOriginal = data.stableDecimals;

  const tokenPrice = data.tokenPrice;

  const tokenDecimals = Math.pow(10, tokenDecimalsOriginal) / (1 / tokenMinimum);

  const priceForMinimum = tokenPrice / (1 / tokenMinimum);

  let stablecoinDecimal = 0;
  let _priceForMinimum = priceForMinimum;

  if (_priceForMinimum >= 10) {
    while (_priceForMinimum >= 10) {
      stablecoinDecimal += 1;
      _priceForMinimum /= 10;
    }
    stablecoinDecimal += stablecoinDecimalsOriginal;
  } else {
    stablecoinDecimal =
      stablecoinDecimalsOriginal -
      (_priceForMinimum.toString().includes('.') ? _priceForMinimum.toString().split('.')[1].length : 0);
  }

  const exchangeRate = priceForMinimum / Math.pow(10, stablecoinDecimal - stablecoinDecimalsOriginal);

  return {
    generatedTokenDecimals: Math.log10(tokenDecimals),
    exchangeRate,
    generatedStableDecimals: stablecoinDecimal,
  };
};
