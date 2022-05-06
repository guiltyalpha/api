import React from 'react';
import './SocialMedia.scss';
import { Icon } from '@shared/components';
import { IconColor } from '@shared/models';

function SocialMedia(
  props: {
    color: IconColor,
    align?: 'left' | 'right',
    size?: string,
    instagram?: string,
    telegram?: string,
    discord?: string,
    twitter?: string,
    web?: string,
    facebook?: string,
    reddit?: string,
    youtube?: string,
    medium?: string,
  }) {
  const classes = `c-social-network c-flex c-align-${props.align || 'right'}`;

  return (
    <ul className={classes}>
      {props.web && <li><a href={props.web} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="web"/></a></li>}
      {props.instagram && <li><a href={props.instagram} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="instagram"/></a></li>}
      {props.telegram && <li><a href={props.telegram} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="telegram"/></a></li>}
      {props.discord && <li><a href={props.discord} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="discord"/></a></li>}
      {props.twitter && <li><a href={props.twitter} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="twitter"/></a></li>}
      {props.facebook && <li><a href={props.facebook} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="facebook"/></a></li>}
      {props.reddit && <li><a href={props.reddit} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="reddit"/></a></li>}
      {props.youtube && <li><a href={props.youtube} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" size={props.size} color={props.color} name="youtube"/></a></li>}
      {props.medium && <li><a href={props.medium} target="_blank" rel="noreferrer"><Icon className="c-vertical-middle" height={props.size} width={+props.size + 8} color={props.color} name="medium"/></a></li>}
    </ul>
  );
}

export default SocialMedia;
