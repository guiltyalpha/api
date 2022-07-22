import React from 'react';
import classnames from 'classnames';

import { ProjectStatusService } from '@pages/home/services';

import st from './status.module.css';

type Props = {
  status?: string
  classNames?: string
  value?: string
};

export const Status = ({
  status,
  classNames,
  value,
}: Props) => {
  const transformedStatus = status && ProjectStatusService.transformStatus(status);

  return value ? (
    <span className={ classnames( classNames, st.sale, 'c-status c-font-12-16 c-letter-spacing-2 c-font-color') }>{ value }</span>
  ) : (
    <span className={ classnames( classNames, st[transformedStatus], 'c-status c-font-12-16 c-letter-spacing-2 c-font-color') }>{ status }</span>
  );
};
