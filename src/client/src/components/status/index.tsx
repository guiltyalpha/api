import React from 'react';
import classnames from 'classnames';

import { ProjectStatusService } from '@pages/home/services';

import st from './status.module.css';

type Props = {
  status: string
  classNames?: string
};

export const Status = ({
  status,
  classNames,
}: Props) => {
  const transformedStatus = status && ProjectStatusService.transformStatus(status);

  return (
    <span className={ classnames( classNames, st[transformedStatus], 'c-status c-font-12-16 c-letter-spacing-2 c-font-color c-font-family-1') }>{ status }</span>
  );
};
