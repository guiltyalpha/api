export interface IMenuLink {
  id: number
  path: string
  title: string
  disabled: boolean
  type: 'self' | 'redirect'
}

export const PRODUCTS_LINKS: IMenuLink[] = [
  {
    id: 1,
    path: '/nft-launchpad',
    title: 'NFT Launchpad',
    disabled: true,
    type: 'self',
  },
  {
    id: 2,
    path: '/token-launchpad',
    title: 'Token Launchpad',
    disabled: true,
    type: 'self',
  },
  {
    id: 3,
    path: '/marketplace',
    title: 'NFT marketplace',
    disabled: true,
    type: 'self',
  },
  {
    id: 4,
    path: '/dashboard',
    title: 'Dashboard',
    disabled: false,
    type: 'self',
  },
];

export const KNOWLEDGE_BASE_LINKS: IMenuLink[] = [
  {
    id: 1,
    path: '/calendar',
    title: 'Event calendar',
    disabled: true,
    type: 'self',
  },
  {
    id: 2,
    path: 'https://collectible.to/',
    title: 'Analytics',
    disabled: false,
    type: 'redirect',
  },
  {
    id: 3,
    path: '/rankings',
    title: 'Rankings',
    disabled: true,
    type: 'self',
  },
  {
    id: 4,
    path: '/podcasts',
    title: 'Podcasts',
    disabled: true,
    type: 'self',
  },
  {
    id: 5,
    path: '/videos',
    title: 'Videos',
    disabled: true,
    type: 'self',
  },
];
