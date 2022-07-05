import React, { ReactElement } from 'react';
import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { Splide, SplideTrack, SplideSlide } from '@splidejs/react-splide';
import classNames from 'classnames';

import { HelperService, DateService } from '@services';
import { GetProjects } from '@common/interfaces';

import { Icon } from '@components';

import { ProjectStatusService } from '../../services';

import { ProjectCard } from './project-card';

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
      mt={ 10 }
      onLoad={ scrollToView }
    >
      <header className={ st.header }>
        <Box
          className='c-font-32-38 c-fw-500 c-font-color'
          component='h3'
          mb={ 3 }
          mr={ 1 }
        >{ title }</Box>

        { nav && (
          <Box
            mb={ 3 }
            mr={ 5 }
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
            perPage: 3,
            perMove: 3,
            flickPower: 300,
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
                  />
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
          </div>
        </Splide>
      ) }
    </Box>
  );
}

export default ProjectGrid;
