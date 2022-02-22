import React from 'react';
import './Icon.scss';
import {IconColor} from "@shared/models";

function Icon(
  props: {
    name: string;
    color?: IconColor;
    className?: string
    size?: string
  }) {
  const name = "#" + props.name;
  const size = props.size ? `${props.size}px` : '20px';
  const classes = `c-icon ${props.className} c-icon-color-${props.color || 'dark'}`;
  return (
    <svg className={classes} style={{ width: size, height: size }}>
      <use xlinkHref={name}/>
    </svg>
  );
}

export default Icon;
