import React from 'react';
import classnames from 'classnames';
import { Box } from '@mui/material';

import { ProjectStatusService } from '@home-page/services';
import { CardParams } from '@shared/models';
import { SkeletonLoader } from '../skeleton-loader';

import st from './card.module.css';

export const Card = ({
  imgUrl,
  imgAlt,
  status,
  title,
  subTitle,
  info,
  children,
  network,
  loaded,
}: CardParams) => {
  const transformedStatus = status && ProjectStatusService.transformStatus(status);

  return (
      <div className={ classnames(st.card, { [st.loader]: !loaded }) }>
        <div className={ classnames( st['card-img'], 'c-flex-center c-flex-items-center') }>
          { imgUrl && imgAlt && loaded && (
            <img src={ imgUrl } alt={ imgAlt } />
          ) }

          { !loaded && (
            <SkeletonLoader
              height="200px"
              width='100%'
            />
          ) }
        </div>

        <div className={ st['card-info'] }>
          <div className="c-flex c-flex-items-center">
            { status && loaded && (
              <p className={ classnames(st[transformedStatus], 'c-font-12-18 c-letter-spacing-2 c-font-color') }>{ status }</p>
            ) }

            { !loaded && (
              <SkeletonLoader
                width='55%'
              />
            ) }

            { !!network && loaded && (
              <div className={ classnames( st['card-network'], 'c-flex') }>
                <img className="c-vertical-middle" src={ network.icon } alt="network"/>

                <span className="c-vertical-middle c-font-12-18">{ network.networkName }</span>
              </div>
            ) }

            { !loaded && (
              <Box
                width='35%'
                ml='auto'
              >
                <SkeletonLoader
                  width='100%'
                />
              </Box>
            ) }
          </div>

          { title && loaded && (
            <Box mt={ 1 }>
              <p className="c-font-bold c-font-20-28 c-font-color">{ title }</p>
            </Box>
          ) }

          { !loaded && (
            <Box
              mt={ 2 }
              mb={ 2 }
            >
              <SkeletonLoader width='75%'/>
            </Box>
          ) }

          { subTitle && loaded && (
            <Box mt={ 1 } className={ st['card-description'] }>
              <p className="c-font-16-22 c-clamp-four-lines c-font-color">{ subTitle }</p>
            </Box>
          ) }

          { !loaded && (
            <Box
              mt={ 1 }
            >
              <SkeletonLoader width='100%'/>
            </Box>
          ) }

          { children && loaded && (
            <Box mt={ 2.5 } pt={ 2.5 } className={ classnames( st['card-details'], 'c-flex c-font-color') }>
              { children }
            </Box>
          ) }

          { info && loaded && (
            <Box mt={ 2.5 } pt={ 2.5 } className={ classnames( st['card-details'], 'c-flex c-font-color') }>
              { info }
            </Box>
          ) }

          { !loaded && (
            <Box
              mt='auto'
            >
              <SkeletonLoader width='100%' height="48px" borderRadius={ 10 }/>
            </Box>
          ) }
        </div>
      </div>
  );
};

Card.defaultProps = {
  loaded: true
};
