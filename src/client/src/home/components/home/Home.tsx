import React, {useEffect} from 'react';
import './Home.css';
import { api } from '@core/services';
import HeroSections from "@home/components/hero-section/HeroSection";
import Features from "@home/components/features/Features";
import ApplySection from "@home/components/apply-section/ApplySection";

function Home() {
  let projects
  useEffect(() => {
     api.get('project')
       .then((data) => {
         projects = data;
         console.log(projects);
       });
  });

  return (
    <div>
      <HeroSections />
      <Features />
      <ApplySection />
    </div>
  );
}

export default Home;
