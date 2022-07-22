import { isMobile } from "react-device-detect";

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
    path: '/launcher',
    title: 'Launcher',
    disabled: false,
    type: 'self',
  },
  {
    id: 4,
    path: '/dashboard',
    title: 'Dashboard',
    disabled: isMobile,
    type: 'self',
  },
  {
    id: 3,
    path: '/marketplace',
    title: 'NFT marketplace',
    disabled: true,
    type: 'self',
  },
];

export const KNOWLEDGE_BASE_LINKS: IMenuLink[] = [
  {
    id: 2,
    path: 'https://collectible.to/',
    title: 'Analytics',
    disabled: false,
    type: 'redirect',
  },
  {
    id: 3,
    path: 'https://medium.com/@alpha.guilty',
    title: 'Blog',
    disabled: false,
    type: 'redirect',
  },
  {
    id: 5,
    path: 'https://www.youtube.com/channel/UCUH8_ITd8vaa86XtXqpoY1A',
    title: 'Videos',
    disabled: false,
    type: 'redirect',
  },
  {
    id: 1,
    path: '/calendar',
    title: 'Smart reminder',
    disabled: true,
    type: 'self',
  },
];
