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
    Promise.all([HomeService.getProjects(), HomeService.getHeroSection()])
      .then((data: [Array<GetProjects>, HeroSectionData]) => {
        setProjects(data[0]);
        setHeroSection(data[1]);
      });
  }, []);

  return (
    <div className="c-wrap">
      {!heroSection &&
        <Loader placeholderHeight="100vh" />
      }
      <div className="c-hidden">
        {heroSection && <HeroSections data={heroSection}/>}
        <Features />
        {projects?.length && <ProjectGrid projects={projects} title="Upcoming projects"/>}
        <ApplySection />
      </div>
    </div>
  );
}

export default Home;
