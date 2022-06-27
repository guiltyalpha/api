import React, { useEffect, useState, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { store } from '@store/store';
import { updatePageLoaded } from '@store/reducers';
import { GetProjects, HeroSectionData } from '@common/interfaces';

import { HomeService } from './services';

import { ApplySection } from './components/apply-section';
import { HeroSections } from './components/hero-section';
import { ProjectGrid } from './components/project-grid';
import { FAQsSection } from './components/faqs-section';
import { Partners } from './components/partners';

export const Home = () => {
  const dispatch = useDispatch();
  const componentMounted = useRef(true);

  const [upcomingProjects, setUpcomingProjects] = useState<GetProjects[] | null>(null);
  const [liveProjects, setLiveProjects] = useState<GetProjects[] | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData[]>([]);

  useEffect(() => {
    dispatch(updatePageLoaded(false));

    const networks = store.getState().wallet.networks;

    Promise.all([HomeService.getProjects(), HomeService.getHeroSection()])
      .then(([allProjects, heroSection]: [GetProjects[], HeroSectionData[]]) => {
        const lProjects: GetProjects[] = [];
        const uProjects: GetProjects[] = [];

        const updatedProjectsData = allProjects.map(p => {
          const network = networks.find(n => n.networkName === p.network);

          return {
            ...p,
            network: {
              icon: network?.icon,
              networkName: p.network,
            }
          }
        });

        updatedProjectsData.forEach((p) => {
          if(p.status === 'Sale' || p.status === 'Live') {
            lProjects.push(p as any);
          }

          if(p.status != 'Ended' && p.status != 'Sale') {
            uProjects.push(p as any);
          }
        });

        lProjects.sort((a, b) => new Date(a.projectStartAt).getTime() - new Date(b.projectStartAt).getTime());
        uProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());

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
    <div>
      { heroSection && <HeroSections data={ heroSection }/> }

      { !!liveProjects?.length && <ProjectGrid projects={ liveProjects } title="Live"/> }

      { !!upcomingProjects?.length && <ProjectGrid projects={ upcomingProjects } title="Upcoming projects"/> }

      <Partners />

      <FAQsSection />

      <ApplySection />
    </div>
  );
};
