import React, { useEffect, useState } from 'react';

import { Allocation, ButtonRenamingData } from '@base/dashboard-page/models';
import { ButtonType } from '@shared/models';
import { Button } from '@shared/components';

function ClaimButton(props: { allocation: Allocation, type: ButtonType, className: string, buttonRenamingData: ButtonRenamingData, saleInProgress: string, onClick: (data: Allocation) => void }) {
  const [buttonName, setButtonName] = useState<string>();
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  useEffect(() => {
    const allocationDate = new Date(props.allocation.nextClaimDate);
    const now = new Date();

    if (allocationDate > now || !props.allocation.nextClaimDate || (allocationDate <= now && props.allocation.availableClaim === 0)) {
      setButtonName('Waiting for Distribution');
      setIsDisabled(true);
      return;
    }

    setIsDisabled(false);
  }, []);

  useEffect(() => {
    if (!props.buttonRenamingData.saleId || props.buttonRenamingData.saleId === props.allocation.saleId) {
      setButtonName(props.buttonRenamingData.name);
    }
  }, [props.buttonRenamingData]);

  return (
    <Button
      type={props.type}
      className={props.className}
      loading={props.allocation.saleId === props.saleInProgress}
      disabled={isDisabled}
      onClick={() => props.onClick(props.allocation)}
    >
      {buttonName}
    </Button>
  );
}

export default ClaimButton;
