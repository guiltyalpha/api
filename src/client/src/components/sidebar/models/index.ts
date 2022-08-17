import { isMobile } from "react-device-detect";

export interface IMenuItem {
  id: number
  path?: string
  title: string
  icon?: string
  sublist?: IMenuItem[]
  type?: 'self' | 'redirect'
  status: 'active' | 'new' | 'soon'
  closeMenu?: boolean
}

export enum PATH_IDS {
  HOME = 1,
  LOYALTY = 2,
  COMMUNITY = 3,
  LAUNCHPAD = 4,
  MARKETPLACE = 5,
  DASHBOARD = 6,
  KNOWLEDGE = 7,
  CALENDAR = 8,
  MORE = 9,
}

export const MENU: IMenuItem[] = [
  {
    id: PATH_IDS.HOME,
    path: '/',
    icon: 'menu-home',
    title: 'Home',
    type: 'self',
    status: 'active',
    closeMenu: true,
  },
  {
    id: PATH_IDS.LOYALTY,
    path: '/loyalty',
    icon: 'menu-loyalty',
    title: 'Alpha Loyalty',
    type: 'self',
    status: 'new',
    closeMenu: true,
  },
  {
    id: PATH_IDS.COMMUNITY,
    icon: 'menu-community',
    title: 'Community',
    status: 'active',
    sublist: [
      {
        id: 1,
        path: 'https://twitter.com/AGuiltyOfficial',
        title: 'Twitter',
        type: 'redirect',
        status: 'active',
        closeMenu: true,
      },
      {
        id: 2,
        path: 'https://t.me/AlphaGuiltyAnn',
        title: 'Telegram',
        type: 'redirect',
        status: 'active',
        closeMenu: true,
      },
      {
        id: 3,
        path: 'https://discord.com/invite/S6YgxUfH5S',
        title: 'Discord',
        type: 'redirect',
        status: 'active',
        closeMenu: true,
      },
      {
        id: 4,
        path: 'https://medium.com/@alpha.guilty',
        title: 'Medium',
        type: 'redirect',
        status: 'active',
        closeMenu: true,
      },
    ],
  },
  {
    id: PATH_IDS.LAUNCHPAD,
    path: '/launcher',
    icon: 'menu-launchpad',
    title: 'Launcher',
    status: 'active',
    type: 'self',
    closeMenu: true,
  },
  {
    id: PATH_IDS.DASHBOARD,
    path: '/dashboard',
    icon: 'menu-dashboard',
    type: 'self',
    status: !isMobile ? 'active' : 'soon',
    title: 'Dashboard',
    closeMenu: true,
  },
  {
    id: PATH_IDS.KNOWLEDGE,
    icon: 'menu-knowledge',
    title: 'Knowledge base',
    status: 'active',
    sublist: [
      {
        id: 2,
        path: 'https://medium.com/@alpha.guilty',
        title: 'Blog',
        type: 'redirect',
        status: 'active',
        closeMenu: true,
      },
      {
        id: 3,
        path: 'https://www.youtube.com/channel/UCUH8_ITd8vaa86XtXqpoY1A',
        title: 'Videos',
        type: 'redirect',
        status: 'active',
        closeMenu: true,
      },
    ],
  },
  {
    id: PATH_IDS.MARKETPLACE,
    path: '/marketplace',
    icon: 'menu-marketplace',
    title: 'NFT marketplace',
    type: 'self',
    status: 'soon',
    closeMenu: true,
  },
  {
    id: PATH_IDS.CALENDAR,
    path: '/calendar',
    icon: 'menu-calendar',
    title: 'Smart reminder',
    type: 'self',
    status: 'soon',
    closeMenu: true,
  },
  {
    id: PATH_IDS.MORE,
    icon: 'menu-more',
    title: 'More',
    status: 'active',
    sublist: [
      {
        id: 1,
        path: '/terms-and-condition',
        title: 'Terms and Conditions',
        type: 'self',
        status: 'active',
        closeMenu: true,
      },
      {
        id: 2,
        path: '/privacy-policy',
        title: 'Privacy Policy',
        type: 'self',
        status: 'active',
        closeMenu: true,
      },
    ],
  },
];

export const PATHS = {
  '/twitter': PATH_IDS.COMMUNITY,
  '/telegram': PATH_IDS.COMMUNITY,
  '/discord': PATH_IDS.COMMUNITY,
  '/medium': PATH_IDS.COMMUNITY,
  '/nft-launchpad': PATH_IDS.LAUNCHPAD,
  '/token-launchpad': PATH_IDS.LAUNCHPAD,
  '/analytics': PATH_IDS.KNOWLEDGE,
  '/rankings': PATH_IDS.KNOWLEDGE,
  '/products': PATH_IDS.KNOWLEDGE,
  '/videos': PATH_IDS.KNOWLEDGE,
  '/terms-and-condition': PATH_IDS.MORE,
  '/privacy-policy': PATH_IDS.MORE,
};
