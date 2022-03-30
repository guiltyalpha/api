import React from 'react';
import NumberFormat, { NumberFormatProps } from 'react-number-format';

import { TextInput } from '@shared/components';
import { TextFieldProps } from '@mui/material/TextField/TextField';

function NumberFormatInput(props: NumberFormatProps<TextFieldProps>) {
  return (
    <NumberFormat
      customInput={TextInput}
      {...props}
    />
  );
}

export default NumberFormatInput;
