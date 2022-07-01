import React from 'react';
import NumberFormat, { NumberFormatProps } from 'react-number-format';
import { TextFieldProps } from '@mui/material/TextField/TextField';

export const NumberFormatInput = (props: NumberFormatProps<TextFieldProps>) => {
  return (
    <NumberFormat
      { ...props }
    />
  );
};
