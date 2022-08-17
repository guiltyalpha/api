export type TThemne = 'dark' | 'light';

export interface AppState {
  theme: TThemne
  isMenuOpen: boolean
  isBunnerClosed: boolean
}
