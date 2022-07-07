import React from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';

import { NumberFormatInput } from '@components';

type Props = {
  className: string,
  decimalScale: number,
  disabled?: boolean,
  getInputRef?: ((el: HTMLInputElement) => void) | React.Ref<any>,
  value?: string,
  onValueChange?: (values: NumberFormatValues, sourceInfo: SourceInfo) => void,
};

export const NumberInput = ({
  className,
  decimalScale,
  disabled,
  getInputRef,
  value,
  onValueChange,
}: Props) => {
  return (
    <NumberFormatInput
      decimalScale={ decimalScale }
      className={ className }
      disabled={ disabled }
      thousandSeparator={ true }
      value={ value }
      getInputRef={ getInputRef }
      onValueChange={ onValueChange }
    />
  );
};
