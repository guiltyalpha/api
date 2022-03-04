import React from 'react';
import './HeroSection.scss';
import {Box, Grid} from "@mui/material";
import {Button, Icon, Link} from "@shared/components";
import {Link as RouterLink} from "react-router-dom";

function HeroSections() {
  return (
    <Grid container
      className="c-container c-hero-section"
      columnSpacing={{ xs: 1, md: 3 }}
      justifyContent="center"
      alignItems="center"
    >
      <Grid item md={6} className="c-hero-section-info">
        <h2 className="c-font-bold c-font-48-51">Marketplace for ideas of the future</h2>
        <p className="c-font-16-22">
          Our goal is to create a platform that will help to cover fundraising and marketing activities
          for young and talented creators.
        </p>
        <a href="#upcoming-project" className="c-text-no-decoration">
          <Button type="primary" className="c-button">See Upcoming Sales</Button>
        </a>
      </Grid>
      <Grid item md={6} className="c-hero-section-img">
        <RouterLink to="project/1" className="c-hero-section-link c-text-no-decoration">
          <img className="c-vertical-middle" src="blazon.webp" alt="NFT collection that supports Armed Forces of Ukraine"/>
          <div className="c-hero-section-img-description">
            <p className="c-text-orange c-font-bold c-font-14-20">FEATURED PROJECT:</p>
            <p className="c-font-24-31">NFT collection that supports Armed Forces of Ukraine</p>
            <Box mt={1}>
              <Link underline="hover">
                <span>
                  View More
                  <Icon className="c-hero-section-icon c-vertical-middle" name="link-arrow-left" color="light-orange" />
                </span>
              </Link>
            </Box>
          </div>
        </RouterLink>
      </Grid>
    </Grid>
  );
}



export default HeroSections;
