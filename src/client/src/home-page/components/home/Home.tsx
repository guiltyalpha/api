import React, { useEffect, useState } from 'react';

import { GetProjects } from '@common/interfaces';
import { HeroSections, Features, ApplySection, ProjectGrid, Partners, FAQsSection } from '@home-page/components';
import { HomeService } from '@home-page/services';
import { HeroSectionData } from '@home-page/models';
import { Loader } from '@shared/components';

function Home() {
  const [upcomingProjects, setUpcomingProjects] = useState<Array<GetProjects> | null>(null);
  const [previousProjects, setPreviousProjects] = useState<Array<GetProjects> | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData | null>(null);

  useEffect(() => {
    Promise.all([HomeService.getProjects(), HomeService.getHeroSection()])
      .then(([allProjects, heroSection]: [Array<GetProjects>, HeroSectionData]) => {
        const uProjects: Array<GetProjects> = [];
        const pProjects: Array<GetProjects> = [];

        allProjects.forEach((p) => {
          (p.projectEndAt && new Date(p.projectEndAt) < new Date()) ? pProjects.push(p) : uProjects.push(p);
        });
        setUpcomingProjects(uProjects);
        setPreviousProjects(pProjects);
        setHeroSection(heroSection);
      });
  }, []);

  return (
    <div className="c-wrap">
      {!heroSection &&
        <Loader />
      }
      <div className="c-hidden">
        {heroSection && <HeroSections data={heroSection}/>}
        <Features />
        {!!upcomingProjects?.length && <ProjectGrid projects={upcomingProjects} title="Upcoming projects"/>}
        {!!previousProjects?.length && <ProjectGrid projects={previousProjects} title="Previous projects"/>}
        <Partners />
        <ApplySection />
        <FAQsSection />
      </div>
    </div>
  );
}

export default Home;
