import React from 'react';
import { Icon } from '@shared/components';
import classnames from 'classnames';
import { NavLink } from 'react-router-dom';

import { IMenuItem } from '../models';

type Props = {
  link: IMenuItem
  status: boolean
}

export const SLink = ({
  link,
  status
}: Props) => {
  return (
    <>
      { status ? (
        <>
          { link.type === 'self' ? (
            <NavLink
              to={ link.path }
              className={ linkData => classnames({ 'active': linkData.isActive }, 'c-button-main c-font-14-24') }
            >
              { link.icon && (
                <Icon
                  size="24"
                  name={ link.icon }
                />
              ) }

              <span>{ link.title }</span>
            </NavLink>
          ) : (
            <a
              className="c-button-main c-font-14-24"
              href={ link.path }
              target="_blank"
              rel="noreferrer"
            >
              { link.icon && (
                <Icon
                  size="24"
                  name={ link.icon }
                />
              ) }

              <span>{ link.title }</span>
            </a>
          )}
        </>
      ) : (
        <p className="c-button-main c-button-disabled c-font-14-24">
          { link.icon && (
            <Icon
              size="24"
              name={ link.icon }
            />
          ) }

          { link.title }

          <span className="c-button-disabled-soon c-font-12-15">SOON</span>
        </p>
      )}
    </>
  );
};
