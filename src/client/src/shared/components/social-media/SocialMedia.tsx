import React from 'react';
import './SocialMedia.scss';
import { Icon } from "@shared/components";
import {IconColor} from "@shared/models";

function SocialMedia(
  props: {
    color: IconColor,
    align?: 'left' | 'right',
    instagram?: string | 'hidden',
    telegram?: string | 'hidden',
    discord?: string | 'hidden',
    twitter?: string | 'hidden',
    web?: string | 'hidden',
  }) {
  const classes = `c-social-network c-flex c-align-${props.align || 'right'}`;
  return (
    <ul className={classes}>
      {props.web !== 'hidden' && <li><a href={props.web || '#'} target="_blank"><Icon className="c-vertical-middle" color={props.color} width="22" name="web"/></a></li>}
      {props.instagram !== 'hidden' && <li><a href={props.instagram || '#'} target="_blank"><Icon className="c-vertical-middle" color={props.color} name="instagram"/></a></li>}
      {props.telegram !== 'hidden' && <li><a href={props.telegram || '#'} target="_blank"><Icon className="c-vertical-middle" color={props.color} name="telegram"/></a></li>}
      {props.discord !== 'hidden' && <li><a href={props.discord || '#'} target="_blank"><Icon className="c-vertical-middle" color={props.color} name="discord"/></a></li>}
      {props.twitter !== 'hidden' && <li><a href={props.twitter || '#'} target="_blank"><Icon className="c-vertical-middle" color={props.color} name="twitter"/></a></li>}
    </ul>
  );
}

export default SocialMedia;
