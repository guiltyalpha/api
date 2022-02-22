import React from 'react';
import './SocialMedia.scss';
import { Icon } from "@shared/components";
import {IconColor} from "@shared/models";

function SocialMedia(props: { color: IconColor }) {
  return (
    <ul className="c-social-network c-flex-right">
      <li><a href="#"><Icon className="c-vertical-middle" color={props.color} name="instagram"/></a></li>
      <li><a href="#"><Icon className="c-vertical-middle" color={props.color} name="telegram"/></a></li>
      <li><a href="#"><Icon className="c-vertical-middle" color={props.color} name="discord"/></a></li>
      <li><a href="#"><Icon className="c-vertical-middle" color={props.color} name="twitter"/></a></li>
    </ul>
  );
}

export default SocialMedia;
