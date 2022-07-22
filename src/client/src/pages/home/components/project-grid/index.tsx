import React, { ReactElement } from 'react';
import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { Splide, SplideTrack, SplideSlide } from '@splidejs/react-splide';
import classnames from 'classnames';
import { isDesktop } from 'react-device-detect';

import { HelperService, DateService } from '@services';
import { GetProjects } from '@common/interfaces';

import { Icon, ProjectCard  } from '@components';

import { ProjectStatusService } from '../../services';

import st from './project-grid.module.css';

type Props = {
  projects: GetProjects[]
  title: string
  nav?: ReactElement
}

export const ProjectGrid = ({
  projects,
  title,
  nav,
}: Props) => {
  const { hash } = useLocation();

  const scrollToView = () => {
    if (hash) {
      const element = document.querySelector(hash);

      element.scrollIntoView();
    }
  };

  return (
    <Box
      id="upcoming-project"
      component="section"
      className={ st.wrapper }
      mt={ { xs: 5, sm: 7.5 } }
      onLoad={ scrollToView }
    >
      <header className={ st.header }>
        <Box
          className='c-font-20-24 c-sm-font-32-38 c-fw-500 c-font-color'
          component='h3'
          mr={ 1 }
        >{ title }</Box>

        { nav && (
          <Box
            className={ st['see-more'] }
            mr={ { xs: 1, sm: 2, xl: 5.87 } }
          >{ nav  }</Box>
        ) }
      </header>

      { projects.length && (
        <Splide
          className={ st['slider-wrapper'] }
          options={ {
            rewind: false,
            fixedWidth: '256px',
            gap: 12,
            pagination: false,
            trimSpace: false,
            mediaQuery: 'min',
            arrows: isDesktop,
            perPage: 1,
            perMove: 1,
            flickPower: 300,
            breakpoints: {
              570: {
                perPage: 2,
                perMove: 2,
              },
              850: {
                perPage: 3,
                perMove: 3,
              },
            }
          } }
          tag="section"
          hasTrack={ false }
        >
          <div className={ st.list }>
            <SplideTrack>
              { projects.map((data) => (
                <SplideSlide key={ data.id }>
                  <ProjectCard
                    id={ data.id }
                    linkTitle={ data.linkTitle }
                    img={ data.previewImage }
                    network={ data.network as any }
                    raise={ data.hardcap ? `${HelperService.addNumberSeparator(data.hardcap)} ${ data.projectCurrency }` : ''}
                    status={ ProjectStatusService.getProjectStatus({
                      subscribeStartAt: data.subscribeStartAt,
                      subscribeEndAt: data.subscribeEndAt,
                      projectStartAt: data.projectStartAt,
                      projectEndAt: data.projectEndAt,
                    }) }
                    saleDate={ DateService.formatDateWithYear(data.projectStartAt) }
                    projectName={ data.projectName }
                    isNFT={ data.isNFT }
                  />
                </SplideSlide>
              ))}
            </SplideTrack>

            <div className={ classnames(st.nav, 'splide__arrows') }>
              <button
                className={ classnames(st.btn, 'splide__arrow splide__arrow--prev') }
                style={ { transform: 'rotate(90deg)' } }
              >
                <Icon
                  size="16"
                  name="menu-select"
                />
              </button>

              <button
                className={ classnames(st.btn, 'splide__arrow splide__arrow--next') }
                style={ { transform: 'rotate(-90deg)' } }
              >
                <Icon
                  size="24"
                  name="menu-select"
                />
              </button>
            </div>
          </div>
        </Splide>
      ) }

      <Box
        className={ st.footer }
        component="footer"
        mt={ 1.5 }
      >
        { nav && <Box>{ nav }</Box> }
      </Box>
    </Box>
  );
}
