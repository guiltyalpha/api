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

export const MENU: IMenuItem[] = [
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
