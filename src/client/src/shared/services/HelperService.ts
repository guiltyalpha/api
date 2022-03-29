import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';

export default class HelperService {
  public static isSmallBP: () => any = () => {
    return useMediaQuery.bind(this, useTheme().breakpoints.down('sm'));
  };
}
