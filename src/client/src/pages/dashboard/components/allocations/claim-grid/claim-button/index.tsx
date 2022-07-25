import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';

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

  const SUBMIT_BUTTON_NAMES = {
    SUCCESS: 'Success',
    REJECTED: 'Rejected',
    FAILED: 'Failed',
  };

  const buttonStyle: {[key: string]: ButtonType} = {
    [SUBMIT_BUTTON_NAMES.SUCCESS]: 'checked',
    [SUBMIT_BUTTON_NAMES.REJECTED]: 'error',
    [SUBMIT_BUTTON_NAMES.FAILED]: 'error',
  };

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

  return allocation.availableClaim > 0 ? (
    <Button
      style={ buttonStyle[buttonName] || 'primary' }
      className={ className }
      loading={ allocation.saleId === saleInProgress }
      disabled={ isDisabled }
      onClick={ () => onClick(allocation) }
    >
      { `${buttonName} ${ allocation?.availableClaim } ${allocation?.tokenSymbol}` }
    </Button>
  ) : (
    <Box
      className="c-text-center c-full-width c-font-16-22 c-font-color-2 c-fw-500"
      component="p"
      mt={ 1.75 }
    >
      No Available Tokens
    </Box>
  );
}
