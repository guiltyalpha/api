import React from 'react';
import classNames from 'classnames';

import st from './skeleton-loader.module.css';

type Props = {
  width: string
  height?: string
  borderRadius?: number
  classes?: string
};

export const SkeletonLoader = ({
  width,
  height,
  borderRadius,
  classes
}: Props) => {
  return (
    <div
      className={ classNames(st.loader, classes) }
      style={ {
        width: width,
        height: height,
        borderRadius: `${borderRadius}px`
      } }
    />
  );
};

SkeletonLoader.defaultProps = {
  height: '16px',
  borderRadius: 2
};
