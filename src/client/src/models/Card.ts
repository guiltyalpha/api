import { INetwork } from '@pages/home/models';
import { ReactElement } from 'react';

export interface CardParams {
  imgUrl?: string
  imgAlt?: string
  status?: string
  title?: string
  info?: ReactElement
  children?: ReactElement
  loaded?: boolean
  network?: INetwork
  isNFT?: boolean
}

export interface ProjectCardParams {
  id: number
  linkTitle: string
  img: string
  status: string
  projectName: string
  saleDate: string
  raise: string
  network?: INetwork
  isNFT?: boolean
}
