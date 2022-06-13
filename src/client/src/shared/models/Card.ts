import { ReactElement } from 'react';

export interface CardParams {
  imgUrl?: string
  imgAlt?: string
  status?: string
  title?: string
  info?: ReactElement
  subTitle?: string
  children?: ReactElement
  loaded?: boolean
  network?: {
    icon: string
    networkName: string
  }
}
