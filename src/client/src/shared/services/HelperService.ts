import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';

export default class HelperService {
  public static isSmallBP: () => any = () => {
    return useMediaQuery.bind(this, useTheme().breakpoints.down('sm'));
  };

  public static addNumberSeparator(data: number | string | null): string | null {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;

    return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
  }
}
