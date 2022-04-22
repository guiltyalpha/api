import React from 'react';
import './Icon.scss';
import { IconColor } from '@shared/models';

function Icon(
  props: {
    name: string;
    color?: IconColor;
    className?: string;
    size?: string;
    height?: string | number;
    width?: string | number;
    onClick?: () => void;
  }) {
  const name = `#${props.name}`;
  const size = props.size ? `${props.size}px` : '20px';
  const height = `${props.height}px`;
  const width = `${props.width}px`;
  const classes = `c-icon ${props.className} c-icon-color-${props.color || 'dark'}`;

  return (
    <svg className={classes} style={{ width: props.width ? width : size, height: props.height ? height : size }} onClick={props.onClick}>
      <use xlinkHref={name}/>
    </svg>
  );
}

export default Icon;
