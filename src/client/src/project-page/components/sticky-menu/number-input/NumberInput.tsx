import React from 'react';
import { NumberFormatInput } from '@shared/components';
import { NumberFormatValues, SourceInfo } from 'react-number-format';

function NumberInput(
  props: {
    className: string,
    decimalScale: number,
    disabled?: boolean,
    inputRef?: React.RefObject<HTMLInputElement>,
    value?: string,
    onValueChange?: (values: NumberFormatValues, sourceInfo: SourceInfo) => void,
  }) {
  return (
    <NumberFormatInput
      decimalScale={props.decimalScale}
      className={props.className}
      inputProps={{ disabled: props.disabled }}
      thousandSeparator={true}
      inputRef={props.inputRef}
      value={props.value}
      onValueChange={props.onValueChange}
    />
  );
}

export default NumberInput;
