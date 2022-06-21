import React, { useEffect, useState, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { store } from '@store/store';
import { updatePageLoaded } from '@store/reducers';

import { HomeService } from '@home-page/services';
import { GetProjects, ProjectStatus } from '@common/interfaces';
import { HeroSectionData } from '@home-page/models';

import { ApplySection } from './components/apply-section';
import { HeroSections } from './components/hero-section';
import { ProjectGrid } from './components/project-grid';
import { Partners } from './components/partners';
import { FAQsSection } from './components/faqs-section';

export const Home = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const [upcomingProjects, setUpcomingProjects] = useState<GetProjects[] | null>(null);
  const [liveProjects, setLiveProjects] = useState<GetProjects[] | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData | null>(null);

  useEffect(() => {
    if (componentMounted.current) {
      dispatch(updatePageLoaded(false));
    }

    const networks = store.getState().wallet.networks;

    Promise.all([HomeService.getProjects(), HomeService.getHeroSection()])
      .then(([allProjects, heroSection]: [Array<GetProjects>, HeroSectionData]) => {
        const lProjects: GetProjects[] = [];
        const uProjects: GetProjects[] = [];

        const updatedProjectsData = allProjects.map(p => {
          const network = networks.find(n => n.networkName === p.network);

          return {
            ...p,
            network: {
              icon: network.icon,
              networkName: p.network,
            }
          }
        });

        updatedProjectsData.forEach((p) => {
          if(p.status === ProjectStatus.Sale || p.status === ProjectStatus.Live) {
            lProjects.push(p as any);
          }

          if(p.status != ProjectStatus.Ended && p.status === ProjectStatus.Sale) {
            uProjects.push(p as any);
          }
        });

        if (componentMounted.current) {
          setLiveProjects(lProjects);
          setUpcomingProjects(uProjects);
          setHeroSection(heroSection);

          dispatch(updatePageLoaded(true));
        }
      });

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return (
    <div className="c-hidden">
      { heroSection && <HeroSections data={ heroSection }/> }

      { !!liveProjects?.length && <ProjectGrid projects={ liveProjects } title="Live"/> }

      { !!upcomingProjects?.length && <ProjectGrid projects={ upcomingProjects } title="Upcoming projects"/> }

      <Partners />

      <FAQsSection />

      <ApplySection />
    </div>
  );
};
