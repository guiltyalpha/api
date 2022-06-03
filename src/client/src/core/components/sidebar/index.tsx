import React from 'react';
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

const menu: IMenuItem[] = [
  {
    id: 1,
    path: '/',
    icon: 'menu-home',
    title: 'Home',
  },
  {
    id: 2,
    icon: 'menu-community',
    title: 'Community',
    sublist: [
      {
        id: 1,
        path: '',
        title: 'Twitter',
      },
      {
        id: 2,
        path: '',
        title: 'Telegram',
      },
      {
        id: 3,
        path: '',
        title: 'Discord',
      },
      {
        id: 4,
        path: '',
        title: 'Medium',
      }
    ],
  },
  {
    id: 3,
    icon: 'menu-launchpad',
    title: 'Launchpad',
    sublist: [
      {
        id: 1,
        path: '',
        title: 'NFT Launchpad',
      },
      {
        id: 2,
        path: '',
        title: 'Token Launchpad',
      }
    ]
  },
  {
    id: 4,
    path: '/marketplace',
    icon: 'menu-marketplace',
    title: 'NFT marketplace',
  },
  {
    id: 5,
    path: '/dashboard',
    icon: 'menu-dashboard',
    title: 'Dashboard',
  },
  {
    id: 6,
    icon: 'menu-knowledge',
    title: 'Knowledge base',
    sublist: [
      {
        id: 1,
        path: '',
        title: 'Analytics',
      },
      {
        id: 2,
        path: '',
        title: 'Rankings',
      },
      {
        id: 3,
        path: '',
        title: 'Podcasts',
      },
      {
        id: 4,
        path: '',
        title: 'Videos',
      },
    ],
  },
  {
    id: 7,
    path: '/calendar',
    icon: 'menu-calendar',
    title: 'Event calendar',
  },
  {
    id: 8,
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

export const Sidebar = () => {
  const location = useLocation();

  return (
    <section className={ classnames(st.wrapper, 'c-user-select-none') }>
      { menu.length && (
        <nav>
          <ul className={ st.nav }>
            { menu.map(link => (
              <>
                { (link.path || link.sublist) && (
                  <li key={ link.id }>
                    { link.sublist && link.sublist.length && (
                      <button
                        className={ classnames({ 'active':  link.sublist.find(el => el.path === location.pathname ) }, 'c-button-main c-font-14-24') }
                        type="button"
                      >
                        { link.icon && (
                          <Icon
                            size="24"
                            name={ link.icon }
                          />
                        ) }

                        { link.title }

                        <Icon
                          className={ st.icon }
                          name="menu-select"
                          size="24"
                        />
                      </button>
                    ) }

                    { link.path && !link.sublist && (
                      <NavLink
                        to={ link.path }
                        className={ link => classnames({ 'active': link.isActive }, 'c-button-main c-font-14-24') }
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
              </>
            )) }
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
