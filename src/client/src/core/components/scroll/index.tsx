import React, { useEffect, useRef } from 'react';
import OverlayScrollbars from 'overlayscrollbars';

import st from './scroll.module.css';

interface OverflowBehavior {
  x: 'hidden' | 'scroll' | 'visible-hidden' | 'visible-scroll',
  y: 'hidden' | 'scroll' | 'visible-hidden' | 'visible-scroll'
}

interface Props {
  resize: 'none' | 'both' | 'horizontal' | 'vertical',
  paddingAbsolute: boolean,
  overflowBehavior: OverflowBehavior,
  sizeAutoCapable: boolean,
  children: any
}

export const Scroll = ({
  resize,
  paddingAbsolute,
  overflowBehavior,
  sizeAutoCapable,
  children
}: Props) => {
  const scroll = useRef(null);

  useEffect(() => {
    const scrollObject = OverlayScrollbars(scroll.current, {
      resize,
      paddingAbsolute: paddingAbsolute,
      overflowBehavior: overflowBehavior,
      sizeAutoCapable: sizeAutoCapable,
    });

    return () => {
      scrollObject.destroy();
    }
  }, []);

  return (
    <div className={ st.wrapper }>
      <section ref={ scroll } style={ { height: '100%' } }>
        { children }
      </section>
    </div>
  )
};

Scroll.defaultProps = {
  resize: 'none',
  paddingAbsolute: true,
  overflowBehavior: {
    x: 'scroll',
    y: 'scroll'
  },
  sizeAutoCapable: false,
} as Partial<Props>;
