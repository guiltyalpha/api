export interface IMenuItem {
  id: number
  path?: string
  title: string
  icon?: string
  sublist?: IMenuItem[]
  type: 'self' | 'redirect'
  status: boolean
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

export const MENU: IMenuItem[] = [
  {
    id: PathsIds.HOME,
    path: '/',
    icon: 'menu-home',
    title: 'Home',
    type: 'self',
    status: true,
  },
  {
    id: PathsIds.COMMUNITY,
    icon: 'menu-community',
    title: 'Community',
    type: 'redirect',
    status: true,
    sublist: [
      {
        id: 1,
        path: 'https://twitter.com/AGuiltyOfficial',
        title: 'Twitter',
        type: 'redirect',
        status: true,
      },
      {
        id: 2,
        path: 'https://t.me/AlphaGuiltyAnn',
        title: 'Telegram',
        type: 'redirect',
        status: true,
      },
      {
        id: 3,
        path: 'https://discord.com/invite/S6YgxUfH5S',
        title: 'Discord',
        type: 'redirect',
        status: true,
      },
      {
        id: 4,
        path: 'https://medium.com/@alpha.guilty',
        title: 'Medium',
        type: 'redirect',
        status: true,
      }
    ],
  },
  {
    id: PathsIds.LAUNCHPAD,
    icon: 'menu-launchpad',
    title: 'Launchpad',
    status: false,
    type: 'self',
    sublist: [
      {
        id: 1,
        path: '/nft-launchpad',
        title: 'NFT Launchpad',
        type: 'self',
        status: false,
      },
      {
        id: 2,
        path: '/token-launchpad',
        title: 'Token Launchpad',
        type: 'self',
        status: false,
      }
    ]
  },
  {
    id: PathsIds.MARKETPLACE,
    path: '/marketplace',
    icon: 'menu-marketplace',
    title: 'NFT marketplace',
    type: 'self',
    status: false,
  },
  {
    id: PathsIds.DASHBOARD,
    path: '/dashboard',
    icon: 'menu-dashboard',
    type: 'self',
    status: true,
    title: 'Dashboard',
  },
  {
    id: PathsIds.KNOWLEDGE,
    icon: 'menu-knowledge',
    title: 'Knowledge base',
    type: 'self',
    status: false,
    sublist: [
      {
        id: 1,
        path: '/analytics',
        title: 'Analytics',
        type: 'self',
        status: false,
      },
      {
        id: 2,
        path: '/rankings',
        title: 'Rankings',
        type: 'self',
        status: false,
      },
      {
        id: 3,
        path: '/podcasts',
        title: 'Podcasts',
        type: 'self',
        status: false,
      },
      {
        id: 4,
        path: '/videos',
        title: 'Videos',
        type: 'self',
        status: false,
      },
    ],
  },
  {
    id: PathsIds.CALENDAR,
    path: '/calendar',
    icon: 'menu-calendar',
    title: 'Event calendar',
    type: 'self',
    status: false,
  },
  {
    id: PathsIds.MORE,
    icon: 'menu-more',
    title: 'More',
    type: 'self',
    status: true,
    sublist: [
      {
        id: 1,
        path: '/terms-and-condition',
        title: 'Terms and Conditions',
        type: 'self',
        status: true,
      },
      {
        id: 2,
        path: '/privacy-policy',
        title: 'Privacy Policy',
        type: 'self',
        status: true,
      },
    ],
  },
];

export const PATHS = {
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
