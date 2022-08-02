import React, { useEffect, useState } from 'react';
import classnames from 'classnames';

import { Icon, SkeletonLoader } from '@components';

import st from './image.module.css';

type Props = {
  src: string
  alt: string
  size?: string
  isBackground?: boolean
};

export const Image = ({
  src,
  alt,
  size,
  isBackground,
}: Props) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [imgSrc, setImgSrc] = useState<string>(src);

  useEffect(() => {
    if(src === "") {
      setLoaded(false);
      setError(true);
    } else {
      setImgSrc(src);
    }
  }, [src]);

  return (
    <div
      className={ st.wrapper }
      style={ { backgroundColor: isBackground ? 'var(--image-background-color)' : null } }
    >
      <img
        className={ classnames( { [st.opacity]: !loaded || error }, 'lazyload') }
        data-src={ imgSrc }
        alt={ alt }
        onError={ () => setError(true) }
        onLoad={ () => setLoaded(true) }
      />

      { !loaded && !error && (
        <div className={ st['loader-wrapper'] }>
          <SkeletonLoader width="100%" height="100%"/>
        </div>
      ) }

      { error && !loaded && (
        <div className={ st['loader-wrapper'] }>
          <Icon
            name="image-error"
            size={ size }
          />
        </div>
      ) }
    </div>
  );
};

Image.defaultProps = {
  src: '',
  alt: 'image',
  size: '55',
  isBackground: true,
} as Partial<Props>;
