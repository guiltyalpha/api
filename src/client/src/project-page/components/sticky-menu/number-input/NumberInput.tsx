import React from 'react';
import { NumberFormatInput } from '@shared/components';
import { NumberFormatValues, SourceInfo } from 'react-number-format';

function NumberInput(
  props: {
    className: string,
    disabled?: boolean,
    inputRef?: React.RefObject<HTMLInputElement>,
    onValueChange?: (values: NumberFormatValues, sourceInfo: SourceInfo) => void,
  }) {
  return (
    <NumberFormatInput
      className={props.className}
      inputProps={{ disabled: props.disabled }}
      thousandSeparator={true}
      inputRef={props.inputRef}
      onValueChange={props.onValueChange}
    />
  );
}

export default NumberInput;
