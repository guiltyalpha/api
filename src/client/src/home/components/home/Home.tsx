import React, {useEffect, useState} from 'react';
import './Home.css';
import { api } from '@core/services';
import HeroSections from "@home/components/hero-section/HeroSection";
import Features from "@home/components/features/Features";
import ApplySection from "@home/components/apply-section/ApplySection";
import ProjectCard from "@home/components/project-card/ProjectCard";
import {Grid} from "@mui/material";
import {GetProjects} from "../../../../../shared/interfaces";

function Home() {
  const [projects, setProjects] = useState<Array<GetProjects> | null>(null);


  useEffect(() => {
    api.get('project')
      .then((data: Array<GetProjects>) => {
        setProjects(data);
        console.log(data);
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
      <HeroSections />
      <Features />
      <h3 id="upcoming-project" className="c-container c-font-40-48">Upcoming projects</h3>
      <Grid container
            className="c-container"
            columnSpacing={{ xs: 1, md: 3 }}
            alignItems="stretch"
      >
          {projects && projects.map((data) => (
            <Grid item xl={3} lg={4} md={6} key={data.id} mt={3}>
              <ProjectCard id={data.id}
                           img={data.previewImage}
                           goal={`${data.hardcap} ${data.projectCurrency}`}
                           inProgress={data.subscribeStartAt && +data.subscribeStartAt < Date.now() && data.subscribeEndAt && +data.subscribeEndAt > Date.now() || false}
                           saleDate={formatDate(data.projectStartAt)}
                           projectDescription={data.shortDescription}
                           projectName={data.projectName}/>
            </Grid>
          ))}
      </Grid>
      <ApplySection />
    </div>
  );
}

export default Home;
