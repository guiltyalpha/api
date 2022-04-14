import React, { useEffect, useState } from 'react';

import { GetProjects } from '@common/interfaces';
import { HeroSections, Features, ApplySection, ProjectGrid } from '@home-page/components';
import { HomeService } from '@home-page/services';
import { HeroSectionData } from '@home-page/models';
import { Loader } from '@shared/components';

function Home() {
  const [projects, setProjects] = useState<Array<GetProjects> | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData | null>(null);

  useEffect(() => {
    HomeService.getProjects()
      .then((data: Array<GetProjects>) => {
        setProjects(data);
      });

    HomeService.getHeroSection()
      .then((data: HeroSectionData) => {
        setHeroSection(data);
      });
  }, []);

  return (
    <div>
      {!heroSection &&
        <Loader placeholderHeight="100vh" />
      }
      {heroSection && <HeroSections data={heroSection}/>}
      <Features />
      {projects?.length && <ProjectGrid projects={projects} title="Upcoming projects"/>}
      <ApplySection />
    </div>
  );
}

export default Home;
