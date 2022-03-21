import React, {useEffect, useState} from 'react';
import {Box, Grid} from "@mui/material";

import {GetProjects} from "@common/interfaces";
import {HeroSections, Features, ProjectCard, ApplySection} from "@home-page/components";
import {ProjectStatusService, HomeService} from "@home-page/services";
import {HelperService} from "@shared/services";
import {HeroSectionData} from "@home-page/models";


function Home() {
  const [projects, setProjects] = useState<Array<GetProjects> | null>(null);
  const [heroSection, setHeroSection] = useState<HeroSectionData | null>(null);

  const isSmall = HelperService.isSmallBP();

  useEffect(() => {
    HomeService.getProjects()
      .then((data: Array<GetProjects>) => {
        setProjects(data);
      });

    HomeService.getHeroSection()
      .then((data: HeroSectionData) => {
        setHeroSection(data);
      });
  }, [])

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    const d = new Date(date);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return `${monthNames[d.getMonth()]} ${d.getDay()}, ${d.getFullYear()}`;
  }

  return (
    <div>
      {heroSection && <HeroSections data={heroSection}/>}
      <Features />
      {projects?.length && <Box id="upcoming-project" mt={isSmall ? 0 : 8} pt={10}>
        <h3 className="c-container c-sm-container c-font-40-48 c-sm-font-28-34">Upcoming projects</h3>
        <Grid container
          className="c-container c-sm-container"
          columnSpacing={{xs: 1, md: 3}}
          alignItems="stretch"
        >
          {projects.map((data) => (
            <Grid item xl={3} lg={4} sm={6} xs={12} key={data.id} mt={3}>
              <ProjectCard id={data.id}
                img={data.previewImage}
                goal={`${data.hardcap} ${data.projectCurrency}`}
                status={ProjectStatusService.getProjectStatus({
                  subscribeStartAt: data.subscribeStartAt,
                  subscribeEndAt: data.subscribeEndAt,
                  projectStartAt: data.projectStartAt,
                  projectEndAt: data.projectEndAt
                })}
                saleDate={formatDate(data.projectStartAt)}
                projectDescription={data.shortDescription}
                projectName={data.projectName}/>
            </Grid>
          ))}
        </Grid>
      </Box>}
      <ApplySection />
    </div>
  );
}

export default Home;
