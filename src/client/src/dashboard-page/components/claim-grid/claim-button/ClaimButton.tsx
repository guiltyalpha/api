import React, { useEffect, useState } from 'react';

import { Allocation } from '@base/dashboard-page/models';
import { ButtonType } from '@shared/models';
import { Button } from '@shared/components';

function ClaimButton(props: { allocation: Allocation, type: ButtonType, className: string, buttonName: string, loading: boolean, onClick: (data: Allocation) => void }) {
  const [buttonName, setButtonName] = useState<string>(props.buttonName);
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

  return (
    <Button
      type={props.type}
      className={props.className}
      loading={props.loading}
      disabled={isDisabled}
      onClick={() => props.onClick(props.allocation)}
    >
      {buttonName}
    </Button>
  );
}

export default ClaimButton;
