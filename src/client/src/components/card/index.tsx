import React from 'react';
import classnames from 'classnames';

import { CardParams } from '@models';
import { ProjectStatusService } from '@pages/home/services';
import { Image } from '@components';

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
}: CardParams) => {
  const transformedStatus = status && ProjectStatusService.transformStatus(status);

  return (
      <div className={ classnames(st.card, { [st.loader]: !loaded }) }>
        { loaded && (
          <div className={ st['img-wrapper'] }>
            { status && (
              <p className={ classnames(st[transformedStatus], 'c-font-12-16 c-letter-spacing-2 c-font-color c-font-family-1') }>{ status }</p>
            ) }

            { (imgUrl || imgUrl === "") && (
              <Image src={ imgUrl } alt={ imgAlt }/>
            ) }
          </div>
        ) }

        { loaded && (
          <div className={ st.info }>
            <div className={ st.header }>
              { title && (
                <p className={ classnames( st.title, 'c-font-bold c-font-20-24 c-font-color c-font-family-1') }>{ title }</p>
              ) }

              { !!network && network.icon && (
                <div className={ st.network }
                >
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
