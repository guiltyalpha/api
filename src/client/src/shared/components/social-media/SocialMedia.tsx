import React from 'react';
import './SocialMedia.scss';
import {Icon} from "@shared/components";
import {IconColor} from "@shared/models";

function SocialMedia(
  props: {
    color: IconColor,
    align?: 'left' | 'right',
    instagram?: string | 'hidden' | 'disabled',
    telegram?: string | 'hidden' | 'disabled',
    discord?: string | 'hidden' | 'disabled',
    twitter?: string | 'hidden' | 'disabled',
    web?: string | 'hidden' | 'disabled',
    size?: string,
  }) {
  const classes = `c-social-network c-flex c-align-${props.align || 'right'}`;
  return (
    <ul className={classes}>
      {props.web !== 'hidden' && props.web !== 'disabled' && <li><a href={props.web || '#'} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} width="22" name="web"/></a></li>}
      {props.web === 'disabled' && <li><Icon className="c-vertical-middle" size={props.size} color={props.color} width="22" name="web"/></li>}
      {props.instagram !== 'hidden' && props.instagram !== 'disabled' && <li><a href={props.instagram || '#'} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="instagram"/></a></li>}
      {props.instagram === 'disabled' && <li><Icon className="c-vertical-middle" size={props.size} color={props.color} name="instagram"/></li>}
      {props.telegram !== 'hidden' && props.telegram !== 'disabled' && <li><a href={props.telegram || 'https://t.me/CPAD_launch'} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="telegram"/></a></li>}
      {props.telegram === 'disabled' && <li><Icon className="c-vertical-middle" size={props.size} color={props.color} name="telegram"/></li>}
      {props.discord !== 'hidden' && props.discord !== 'disabled' && <li><a href={props.discord || 'https://discord.com/invite/5qK2qtzU'} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="discord"/></a></li>}
      {props.discord === 'disabled' && <li><Icon className="c-vertical-middle" size={props.size} color={props.color} name="discord"/></li>}
      {props.twitter !== 'hidden' && props.twitter !== 'disabled' && <li><a href={props.twitter || 'https://twitter.com/CPAD_launch'} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="twitter"/></a></li>}
      {props.twitter === 'disabled' && <li><Icon className="c-vertical-middle" size={props.size} color={props.color} name="twitter"/></li>}
    </ul>
  );
}

export default SocialMedia;
