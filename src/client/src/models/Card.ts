import { INetwork } from '@base/views/home/models';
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
}
