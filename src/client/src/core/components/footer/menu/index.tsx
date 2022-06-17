import React from 'react';
import { NavLink } from 'react-router-dom';
import classnames from 'classnames';
import { IMenuLink } from '../models';

import st from './menu.module.css';

type Props = {
  links: IMenuLink[]
};

export const Menu = ({
  links,
}: Props) => {
  return (
    <ul className={ st.menu }>
      { links.map(link => (
        <li key={ link.id }>
          <NavLink
            to={ link.path }
            className={ linkData => classnames({ [st.active]: linkData.isActive }, st.link, 'c-font-16-22') }
          >
            { link.title }
          </NavLink>
        </li>
      )) }
    </ul>
  )
};
