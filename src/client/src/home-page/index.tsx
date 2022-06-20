import React, { useEffect, useState, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { updatePageLoaded } from '@store/reducers';

import { HomeService } from '@home-page/services';
import { GetProjects } from '@common/interfaces';
import { HeroSectionData } from '@home-page/models';

import { ApplySection } from './components/apply-section';
import { HeroSections } from './components/hero-section';
import { Features } from './components/features';
import { ProjectGrid } from './components/project-grid';
import { Partners } from './components/partners';
import { FAQsSection } from './components/faqs-section';

export const Home = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const [upcomingProjects, setUpcomingProjects] = useState<Array<GetProjects> | null>(null);
  const [previousProjects, setPreviousProjects] = useState<Array<GetProjects> | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData | null>(null);

  useEffect(() => {
    if (componentMounted.current) {
      dispatch(updatePageLoaded(false));
    }

    Promise.all([HomeService.getProjects(), HomeService.getHeroSection()])
      .then(([allProjects, heroSection]: [Array<GetProjects>, HeroSectionData]) => {
        const uProjects: Array<GetProjects> = [];
        const pProjects: Array<GetProjects> = [];

        allProjects.forEach((p) => {
          (p.projectEndAt && new Date(p.projectEndAt) < new Date()) ? pProjects.push(p) : uProjects.push(p);
        });

        if (componentMounted.current) {
          setUpcomingProjects(uProjects);
          setPreviousProjects(pProjects);
          setHeroSection(heroSection);

          dispatch(updatePageLoaded(true));
        }
      });

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return (
    <div className="c-wrap">
      <div className="c-hidden">
        { heroSection && <HeroSections data={ heroSection }/> }

        <Features />

        { !!upcomingProjects?.length && <ProjectGrid projects={ upcomingProjects } title="Upcoming projects"/> }

        { !!previousProjects?.length && <ProjectGrid projects={ previousProjects } title="Previous projects"/> }

        <Partners />

        <FAQsSection />

        <ApplySection />
      </div>
    </div>
  );
};
