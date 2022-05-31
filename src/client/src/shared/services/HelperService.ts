import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';

export default class HelperService {
  public static isSmallBP: () => any = () => {
    return useMediaQuery.bind(this, useTheme().breakpoints.down('sm'));
  };

  public static addNumberSeparator(data: number | string | null, maximumFractionDigits: number = 6): string | null {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;

    return n.toLocaleString('en-US', { maximumFractionDigits });
  }

  public static roundDown(data: number | string | null, maximumFractionDigits: number = 2): number | null {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;
    const index = Math.pow(10, maximumFractionDigits);

    return Math.floor(n * index) / index;
  }
}
