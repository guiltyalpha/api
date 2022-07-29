import React, { useMemo } from 'react';
import classnames from 'classnames';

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
  const statusClass = useMemo(() => {
    if(status) {
      return status.toLowerCase().replace(' ', '-');
    }

    return '';
  }, [status]);

  return value ? (
    <span className={ classnames( classNames, st.sale, 'c-status c-font-12-16 c-letter-spacing-2 c-font-color') }>{ value }</span>
  ) : (
    <span className={ classnames( classNames, st[statusClass], 'c-status c-font-12-16 c-letter-spacing-2 c-font-color') }>{ status }</span>
  );
};
