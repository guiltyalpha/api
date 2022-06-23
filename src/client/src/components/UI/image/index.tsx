import React, { useEffect, useState, useRef } from 'react';
import classnames from 'classnames';

import { Icon, SkeletonLoader } from '@components';

import st from './image.module.css';

type Props = {
  src: string
  alt: string
};

export const Image = ({
  src,
  alt
}: Props) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [imgSrc, setImgSrc] = useState<string>(src);

  const image = useRef(null);

  useEffect(() => {
    setImgSrc(src);
    image.current.classList.add('lazyload');
  }, [src]);

  return (
    <div className={ st.wrapper }>
      <img
        ref={ image }
        className={ classnames( { opacity: !loaded || error }, st.image, 'lazyload') }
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
            size="30px"
          />
        </div>
      ) }
    </div>
  );
};

Image.defaultProps = {
  src: '',
  alt: 'image',
} as Partial<Props>;
