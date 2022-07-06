import React from 'react';
import classnames from 'classnames';

import { CardParams } from '@models';
import { Image, Status } from '@components';

import { Skeleton } from './components/skeleton';

import st from './card.module.css';

export const Card = ({
  imgUrl,
  imgAlt,
  status,
  title,
  info,
  children,
  network,
  loaded,
  isNFT,
}: CardParams) => {
  return (
      <div className={ classnames(st.card, { [st.loader]: !loaded }) }>
        { loaded && (
          <div className={ st['img-wrapper'] }>
            { status && (
              <Status status={ status }/>
            ) }

            { (imgUrl || imgUrl === "") && (
              <Image src={ imgUrl } alt={ imgAlt }/>
            ) }
          </div>
        ) }

        { loaded && (
          <div className={ st.info }>
            <div className={ st.header }>
              { isNFT !== undefined && (
                <p className="c-fw-500 c-font-12-24 c-uppercase c-font-color-3">
                  { isNFT ? 'NFT sale' : 'Token sale' }
                </p>
              ) }

              { title && (
                <p className={ classnames( st.title, 'c-font-bold c-font-20-24 c-font-color') }>{ title }</p>
              ) }

              { !!network && network.icon && (
                <div className={ st.network }>
                  <img className="c-vertical-middle" src={ network.icon } alt="network"/>
                </div>
              ) }
            </div>

            { children && (
              <>
                { children }
              </>
            ) }

            { info && loaded && (
              <>
                { info }
              </>
            ) }
          </div>
        ) }

        { !loaded && <Skeleton /> }
      </div>
  );
};

Card.defaultProps = {
  loaded: true
};
