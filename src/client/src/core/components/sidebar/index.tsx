import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';
import { useLocation, NavLink } from 'react-router-dom';

import { Icon } from '@shared/components';
import { Scroll } from '@core/components';
import st from './sidebar.module.css';

import { PATHS, MENU } from './models';

export const Sidebar = () => {
  const location = useLocation();
  const [openedMenu, setOpenedMenu] = useState<number>(null);

  const handleOpenMenu = (id: number) => {
    if(id !== openedMenu) {
      setOpenedMenu(id);
    } else {
      defineOpenedMenu(location.pathname);
    }
  }

  const defineOpenedMenu = (path: string) => {
    if((PATHS as any)[path]) {
      setOpenedMenu((PATHS as any)[path]);
    } else {
      setOpenedMenu(null);
    }
  }

  useEffect(() => {
    defineOpenedMenu(location.pathname);
  }, [location.pathname])

  return (
    <section className={ classnames(st.wrapper, 'c-user-select-none') }>
      { MENU.length && (
        <nav className={ st['nav-wrapper'] }>
          <Scroll
            overflow-behavior="{ x: 'h', y: 's' }"
          >
            <ul className={ st.nav }>
              { MENU.map(link => {
                return (link.path || link.sublist) && (
                  <li key={ link.id }>
                    { link.sublist && link.sublist.length && (
                      <>
                        <button
                          className={ classnames({ 'active':  openedMenu === link.id || link.id === (PATHS as any)[location.pathname] }, 'c-button-main c-font-14-24') }
                          type="button"
                          onClick={ () => handleOpenMenu(link.id) }
                        >
                          { link.icon && (
                            <Icon
                              size="24"
                              name={ link.icon }
                            />
                          ) }

                          { link.title }

                          { link.id !== (PATHS as any)[location.pathname] && (
                            <Icon
                            className={ classnames({ [st.opened]: openedMenu === link.id }, st.icon ) }
                            name="menu-select"
                            size="24"
                          />
                          ) }
                        </button>

                        { (openedMenu === link.id || link.id === (PATHS as any)[location.pathname]) && (
                          <ul className={ st.submenu }>
                            { link.sublist.map(sublink => (
                              <li key={ sublink.id }>
                                <NavLink
                                  to={ sublink.path }
                                  className={ sublink => classnames({ [st.active]: sublink.isActive }, 'c-font-14-17') }
                                >
                                  <span>{ sublink.title }</span>
                                </NavLink>
                              </li>
                            )) }
                          </ul>
                        ) }
                      </>
                    ) }

                    { link.path && !link.sublist && (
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
                    ) }
                  </li>
                ) }
              ) }
            </ul>
          </Scroll>
        </nav>
      ) }

      <footer className={ st.footer }>
        <div className={ st['footer-content'] }>
          <Box
            component="p"
            className={ classnames(st['footer-title'], 'c-font-20-26') }
            sx={ { mb: 1.5, fontWeight: 600 } }
          >
            Have a great project?
          </Box>

          <Box
            component="a"
            className="c-font-16-22 c-text-link"
            sx={ { fontWeight: 500 } }
            href="https://forms.gle/71jfBWkr2rj7qrU28"
            target="_blank"
            rel="noreferrer"
          >
            Get in Touch
          </Box>
        </div>

        <div className={ st['footer-decor'] }/>
      </footer>
    </section>
  )
};
