import React, { useEffect, useState } from 'react';

import { ButtonType } from '@models';
import { Button } from '@components';

import { Allocation, ButtonRenamingData } from '../../../../models';

type Props = {
  allocation: Allocation
  type: ButtonType
  className?: string
  buttonRenamingData: ButtonRenamingData
  saleInProgress: string
  onClick: (data: Allocation) => void
};

export const ClaimButton = ({
  allocation,
  type,
  className,
  buttonRenamingData,
  saleInProgress,
  onClick,
}: Props) => {
  const [buttonName, setButtonName] = useState<string>();
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  useEffect(() => {
    if (allocation.availableClaim === 0) {
      setButtonName('Waiting for Distribution');
      setIsDisabled(true);
      return;
    }

    setIsDisabled(false);
  }, []);

  useEffect(() => {
    if (!buttonRenamingData.saleId || buttonRenamingData.saleId === allocation.saleId) {
      setButtonName(buttonRenamingData.name);
    }
  }, [buttonRenamingData]);

  return (
    <Button
      type={ type }
      className={ className }
      loading={ allocation.saleId === saleInProgress }
      disabled={ isDisabled }
      onClick={ () => onClick(allocation) }
    >
      { `${buttonName} ${ allocation?.availableClaim } {${allocation?.tokenSymbol}}` }
    </Button>
  );
}
