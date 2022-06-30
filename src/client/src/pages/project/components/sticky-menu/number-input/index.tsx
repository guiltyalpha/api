import React from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';

import { NumberFormatInput } from '@components';

type Props = {
  className: string,
  decimalScale: number,
  disabled?: boolean,
  inputRef?: React.RefObject<HTMLInputElement>,
  value?: string,
  onValueChange?: (values: NumberFormatValues, sourceInfo: SourceInfo) => void,
};

export const NumberInput = ({
  className,
  decimalScale,
  disabled,
  inputRef,
  value,
  onValueChange,
}: Props) => {
  return (
    <NumberFormatInput
      decimalScale={ decimalScale }
      className={ className }
      inputProps={ { disabled: disabled } }
      thousandSeparator={ true }
      inputRef={ inputRef }
      value={ value }
      onValueChange={ onValueChange }
    />
  );
}
