import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';
import { useLocation, NavLink } from 'react-router-dom';

import { Icon } from '@shared/components';
import st from './sidebar.module.css';

interface IMenuItem {
  id: number
  path?: string
  title: string
  icon?: string
  sublist?: IMenuItem[]
}

enum PathsIds {
  HOME = 1,
  COMMUNITY = 2,
  LAUNCHPAD = 3,
  MARKETPLACE = 4,
  DASHBOARD = 5,
  KNOWLEDGE = 6,
  CALENDAR = 7,
  MORE = 8,
}

const menu: IMenuItem[] = [
  {
    id: PathsIds.HOME,
    path: '/',
    icon: 'menu-home',
    title: 'Home',
  },
  {
    id: PathsIds.COMMUNITY,
    icon: 'menu-community',
    title: 'Community',
    sublist: [
      {
        id: 1,
        path: '/twitter',
        title: 'Twitter',
      },
      {
        id: 2,
        path: '/telegram',
        title: 'Telegram',
      },
      {
        id: 3,
        path: '/discord',
        title: 'Discord',
      },
      {
        id: 4,
        path: '/medium',
        title: 'Medium',
      }
    ],
  },
  {
    id: PathsIds.LAUNCHPAD,
    icon: 'menu-launchpad',
    title: 'Launchpad',
    sublist: [
      {
        id: 1,
        path: '/nft-launchpad',
        title: 'NFT Launchpad',
      },
      {
        id: 2,
        path: '/token-launchpad',
        title: 'Token Launchpad',
      }
    ]
  },
  {
    id: PathsIds.MARKETPLACE,
    path: '/marketplace',
    icon: 'menu-marketplace',
    title: 'NFT marketplace',
  },
  {
    id: PathsIds.DASHBOARD,
    path: '/dashboard',
    icon: 'menu-dashboard',
    title: 'Dashboard',
  },
  {
    id: PathsIds.KNOWLEDGE,
    icon: 'menu-knowledge',
    title: 'Knowledge base',
    sublist: [
      {
        id: 1,
        path: '/analytics',
        title: 'Analytics',
      },
      {
        id: 2,
        path: '/rankings',
        title: 'Rankings',
      },
      {
        id: 3,
        path: '/products',
        title: 'Podcasts',
      },
      {
        id: 4,
        path: '/videos',
        title: 'Videos',
      },
    ],
  },
  {
    id: PathsIds.CALENDAR,
    path: '/calendar',
    icon: 'menu-calendar',
    title: 'Event calendar',
  },
  {
    id: PathsIds.MORE,
    icon: 'menu-more',
    title: 'More',
    sublist: [
      {
        id: 1,
        path: '/terms-and-condition',
        title: 'Terms and Conditions',
      },
      {
        id: 2,
        path: '/privacy-policy',
        title: 'Privacy Policy',
      },
    ],
  },
];

const paths = {
  '/twitter': PathsIds.COMMUNITY,
  '/telegram': PathsIds.COMMUNITY,
  '/discord': PathsIds.COMMUNITY,
  '/medium': PathsIds.COMMUNITY,
  '/nft-launchpad': PathsIds.LAUNCHPAD,
  '/token-launchpad': PathsIds.LAUNCHPAD,
  '/analytics': PathsIds.KNOWLEDGE,
  '/rankings': PathsIds.KNOWLEDGE,
  '/products': PathsIds.KNOWLEDGE,
  '/videos': PathsIds.KNOWLEDGE,
  '/terms-and-condition': PathsIds.MORE,
  '/privacy-policy': PathsIds.MORE,
}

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
    if((paths as any)[path]) {
      setOpenedMenu((paths as any)[path]);
    } else {
      setOpenedMenu(null);
    }
  }

  useEffect(() => {
    defineOpenedMenu(location.pathname);
  }, [location.pathname])

  return (
    <section className={ classnames(st.wrapper, 'c-user-select-none') }>
      { menu.length && (
        <nav>
          <ul className={ st.nav }>
            { menu.map(link => {
              return (link.path || link.sublist) && (
                <li key={ link.id }>
                  { link.sublist && link.sublist.length && (
                    <>
                      <button
                        className={ classnames({ 'active':  openedMenu === link.id || link.id === (paths as any)[location.pathname] }, 'c-button-main c-font-14-24') }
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

                        { link.id !== (paths as any)[location.pathname] && (
                          <Icon
                          className={ classnames({ [st.opened]: openedMenu === link.id }, st.icon ) }
                          name="menu-select"
                          size="24"
                        />
                        ) }
                      </button>

                      { (openedMenu === link.id || link.id === (paths as any)[location.pathname]) && (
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
