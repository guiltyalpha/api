import React from 'react';
import NumberFormat, { NumberFormatProps } from 'react-number-format';
import { TextFieldProps } from '@mui/material/TextField/TextField';

import { Input } from '../input';

export const NumberFormatInput = (props: NumberFormatProps<TextFieldProps>) => {
  return (
    <NumberFormat
      customInput={ Input }
      {...props}
    />
  );
};
