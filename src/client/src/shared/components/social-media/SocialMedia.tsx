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
      {props.instagram !== 'hidden' && <li><a href={props.instagram || '#'}><Icon className="c-vertical-middle" color={props.color} name="instagram"/></a></li>}
      {props.telegram !== 'hidden' && <li><a href={props.telegram || '#'}><Icon className="c-vertical-middle" color={props.color} name="telegram"/></a></li>}
      {props.discord !== 'hidden' && <li><a href={props.discord || '#'}><Icon className="c-vertical-middle" color={props.color} name="discord"/></a></li>}
      {props.twitter !== 'hidden' && <li><a href={props.twitter || '#'}><Icon className="c-vertical-middle" color={props.color} name="twitter"/></a></li>}
      {props.web !== 'hidden' && <li><a href={props.web || '#'}><Icon className="c-vertical-middle" color={props.color} width="22" name="web"/></a></li>}
    </ul>
  );
}

export default SocialMedia;
