import React, { useEffect, useState, useRef } from 'react';

import { store } from '@store/store';
import { GetProjects, HeroSectionData, GetPartners } from '@common/interfaces';
import { LoggerService, HelperService } from '@services';

import { Loader, Button } from '@components';

import { HomeService } from './services';

import { TopSection } from './components/top-section';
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
  const [partners, setPartners] = useState<GetPartners[]>([]);

  const getProjects = async () => {
    const networks = store.getState().wallet.networks;

    try {
      const [allProjects, heroSection, partnersData]: [GetProjects[], HeroSectionData[], GetPartners[]] =
        await Promise.all([HomeService.getProjects(), HomeService.getHeroSection(), HomeService.getPartners()]);

      const groupedProjects = HelperService.groupProjects(allProjects, networks);
      const sortedProjects = HelperService.sortProjects(groupedProjects);

      if (componentMounted.current) {
        setLiveProjects(sortedProjects.liveProjects);
        setUpcomingProjects(sortedProjects.upcomingProjects);
        setHeroSection(heroSection);
        setPartners(partnersData);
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
    };
  }, []);

  return !isLoaded ? (
    <Loader />
  ) : (
    <div>
      <TopSection/>

      { heroSection && <HeroSections data={ heroSection }/> }

      { !!liveProjects?.length && <ProjectGrid projects={ liveProjects } title="Live"/> }

      { !!upcomingProjects?.length && (
        <ProjectGrid
          projects={ upcomingProjects }
          title="Upcoming projects"
          nav={
            <Button
              style="link"
              href="/launcher"
              target="_self"
            >See all</Button>
          }
        />
      ) }

      { partners?.length && <Partners partners={partners} /> }

      <FAQsSection />

      <ApplySection />
    </div>
  );
};
