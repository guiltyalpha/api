import { isMobile } from "react-device-detect";

export interface IMenuItem {
  id: number
  path?: string
  title: string
  icon?: string
  sublist?: IMenuItem[]
  type?: 'self' | 'redirect'
  status: boolean
  closeMenu?: boolean
}

export enum PATH_IDS {
  HOME = 1,
  COMMUNITY = 2,
  LAUNCHPAD = 3,
  MARKETPLACE = 4,
  DASHBOARD = 5,
  KNOWLEDGE = 6,
  CALENDAR = 7,
  MORE = 8,
}

export const MENU: IMenuItem[] = [
  {
    id: PATH_IDS.HOME,
    path: '/',
    icon: 'menu-home',
    title: 'Home',
    type: 'self',
    status: true,
    closeMenu: true,
  },
  {
    id: PATH_IDS.COMMUNITY,
    icon: 'menu-community',
    title: 'Community',
    status: true,
    sublist: [
      {
        id: 1,
        path: 'https://twitter.com/AGuiltyOfficial',
        title: 'Twitter',
        type: 'redirect',
        status: true,
        closeMenu: true,
      },
      {
        id: 2,
        path: 'https://t.me/AlphaGuiltyAnn',
        title: 'Telegram',
        type: 'redirect',
        status: true,
        closeMenu: true,
      },
      {
        id: 3,
        path: 'https://discord.com/invite/S6YgxUfH5S',
        title: 'Discord',
        type: 'redirect',
        status: true,
        closeMenu: true,
      },
      {
        id: 4,
        path: 'https://medium.com/@alpha.guilty',
        title: 'Medium',
        type: 'redirect',
        status: true,
        closeMenu: true,
      },
    ],
  },
  {
    id: PATH_IDS.LAUNCHPAD,
    path: '/launcher',
    icon: 'menu-launchpad',
    title: 'Launcher',
    status: true,
    type: 'self',
    closeMenu: true,
  },
  {
    id: PATH_IDS.DASHBOARD,
    path: '/dashboard',
    icon: 'menu-dashboard',
    type: 'self',
    status: !isMobile,
    title: 'Dashboard',
    closeMenu: true,
  },
  {
    id: PATH_IDS.KNOWLEDGE,
    icon: 'menu-knowledge',
    title: 'Knowledge base',
    status: true,
    sublist: [
      {
        id: 1,
        path: 'https://collectible.to/',
        title: 'Analytics',
        type: 'redirect',
        status: true,
        closeMenu: true,
      },
      {
        id: 2,
        path: 'https://medium.com/@alpha.guilty',
        title: 'Blog',
        type: 'redirect',
        status: true,
        closeMenu: true,
      },
      {
        id: 3,
        path: 'https://www.youtube.com/channel/UCUH8_ITd8vaa86XtXqpoY1A',
        title: 'Videos',
        type: 'redirect',
        status: true,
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
    status: false,
    closeMenu: true,
  },
  {
    id: PATH_IDS.CALENDAR,
    path: '/calendar',
    icon: 'menu-calendar',
    title: 'Smart reminder',
    type: 'self',
    status: false,
    closeMenu: true,
  },
  {
    id: PATH_IDS.MORE,
    icon: 'menu-more',
    title: 'More',
    status: true,
    sublist: [
      {
        id: 1,
        path: '/terms-and-condition',
        title: 'Terms and Conditions',
        type: 'self',
        status: true,
        closeMenu: true,
      },
      {
        id: 2,
        path: '/privacy-policy',
        title: 'Privacy Policy',
        type: 'self',
        status: true,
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
