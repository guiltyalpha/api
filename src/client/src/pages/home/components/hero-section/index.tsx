import React, { useRef, useState } from 'react';
import { Box } from '@mui/material';
import classNames from 'classnames';
import { Splide, SplideTrack, SplideSlide } from '@splidejs/react-splide';

import { HeroSectionData } from '@common/interfaces';
import { Icon } from '@components';

import { Item } from './item';

import st from './hero.module.css';

type Props = {
  data: HeroSectionData[]
}

export const HeroSections = ({
  data,
}: Props) => {
  const slider = useRef(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  return (
    <Box
      className="c-wrap c-user-select-none"
      component="section"
      mt={ 5 }
    >
      { data.length && data.length === 1 && (
        <Item data={ data[0] } />
      ) }

      { data.length && data.length > 1 && (
        <Splide
          ref={ slider }
          options={ {
            perPage: 1,
            perMove: 1,
            rewind: true,
            rewindByDrag: true,
            autoplay: true,
            interval: 5000,
            trimSpace: false,
            pagination: false,
            dragMinThreshold: {
              mouse: 2,
              touch: 4,
            },
            flickPower: 300,
          } }
          tag="section"
          hasTrack={ false }
          onMoved={ (slide, index) => {
            setCurrentIndex(index)
          } }
        >
          <div className={ st.list }>
            <SplideTrack>
              { data.sort((a, b) => a.priorityNumber - b.priorityNumber).map((data, id) => (
                <SplideSlide key={ id }>
                  <Item data={ data } />
                </SplideSlide>
              ))}
            </SplideTrack>

            <div className={ classNames(st.nav, 'splide__arrows') }>
              <button
                className={ classNames(st.btn, 'splide__arrow splide__arrow--prev') }
                style={ { transform: 'rotate(90deg)' } }
              >
                <Icon
                  size="16"
                  name="menu-select"
                />
              </button>

              <button
                className={ classNames(st.btn, 'splide__arrow splide__arrow--next') }
                style={ { transform: 'rotate(-90deg)' } }
              >
                <Icon
                  size="24"
                  name="menu-select"
                />
              </button>
            </div>

            <ul className={ classNames(st.pagination, 'splide__pagination') }>
              { data.map((item, id) => (
                <li
                  className={ classNames(st['pagination-item'], { [st.active]: id === currentIndex }) }
                  key={ id }
                  style={ { width: `${ 100 / data.length - 4}%` } }
                  onClick={() => slider.current.go(id)}
                />
              ))}
            </ul>
          </div>
        </Splide>
      ) }
    </Box>
  );
}
