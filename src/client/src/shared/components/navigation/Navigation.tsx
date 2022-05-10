import React from 'react';
import './Navigation.scss';
import { NavLink } from 'react-router-dom';
import { Theme } from '@shared/models';

function Navigation(props: { theme: Theme }) {
  const classes = `c-flex c-navigation c-theme-${props.theme}`;

  return (
    <nav>
      <ul className={classes}>
        <li>
          <NavLink to="/" className="c-flex-items-center c-md-flex-center">
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/dashboard" className="c-flex-items-center c-md-flex-center">
            Dashboard
          </NavLink>
        </li>
        <li>
          <a className="c-flex-items-center c-md-flex-center" href="https://collectible.to/" target="_blank" rel="noreferrer" >Analytics</a>
        </li>
      </ul>
    </nav>
  );
}

export default Navigation;
