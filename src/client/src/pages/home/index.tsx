import React, { useEffect, useState, useRef } from 'react';

import { store } from '@store/store';
import { GetProjects, HeroSectionData } from '@common/interfaces';
import { LoggerService } from '@services';

import { Loader, Button } from '@components';

import { HomeService } from './services';

import { ApplySection } from './components/apply-section';
import { HeroSections } from './components/hero-section';
import { ProjectGrid } from './components/project-grid';
import { FAQsSection } from './components/faqs-section';
import { Partners } from './components/partners';

export const Home = () => {
  const componentMounted = useRef(true);

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [upcomingProjects, setUpcomingProjects] = useState<GetProjects[] | null>(null);
  const [liveProjects, setLiveProjects] = useState<GetProjects[] | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData[]>([]);

  const getProjects = async () => {
    const networks = store.getState().wallet.networks;

    try {
      const [allProjects, heroSection]: [GetProjects[], HeroSectionData[]] = await Promise.all([HomeService.getProjects(), HomeService.getHeroSection()])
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

      lProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());
      uProjects.sort((a, b) => {
        if(a.projectStartAt && b.projectStartAt) {
          return new Date(a.projectStartAt).getTime() - new Date(b.projectStartAt).getTime()
        }

        return 1;
      });

      if (componentMounted.current) {
        setLiveProjects(lProjects);
        setUpcomingProjects(uProjects);
        setHeroSection(heroSection);
      }
    } catch (err: any) {
      LoggerService.error('Error during getting projects on home page', err);
    } finally {
      if (componentMounted.current) {
        setIsLoaded(true);
      }
    }
  };

  useEffect(() => {
    getProjects();

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return !isLoaded ? (
    <Loader />
  ) : (
    <div>
      { heroSection && <HeroSections data={ heroSection }/> }

      { !!liveProjects?.length && <ProjectGrid projects={ liveProjects } title="Live"/> }

      { !!upcomingProjects?.length && (
        <ProjectGrid
          projects={ upcomingProjects }
          title="Upcoming projects"
          nav={
            <Button
              type="link"
              href="/launcher"
              target="_self"
            >See all</Button>
          }
        />
      ) }

      <Partners />

      <FAQsSection />

      <ApplySection />
    </div>
  );
};
