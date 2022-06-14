import React, { useEffect, useState } from 'react';

import { Allocation, ButtonRenamingData } from '@base/dashboard-page/models';
import { ButtonType } from '@shared/models';
import { Button } from '@shared/components';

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
      { buttonName }
    </Button>
  );
}
