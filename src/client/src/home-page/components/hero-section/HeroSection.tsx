import React from 'react';
import './HeroSection.scss';
import {Box, Grid, useMediaQuery, useTheme} from "@mui/material";
import {Button, Icon} from "@shared/components";
import {Link} from "react-router-dom";

function HeroSections() {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Grid container
      className="c-container c-sm-container c-hero-section"
      columnSpacing={{ xs: 1, md: 3 }}
      justifyContent="center"
      alignItems="center"
    >
      <Grid item md={6} className="c-hero-section-info">
        <h2 className="c-font-bold c-font-48-51 c-sm-font-36-42">Marketplace for ideas of the future</h2>
        <p className="c-font-16-22">
          Our goal is to create a platform that will help to cover fundraising and marketing activities
          for young and talented creators.
        </p>
        <a href="#upcoming-project" className="c-text-no-decoration">
          <Button type="primary" className="c-button">See Upcoming Sales</Button>
        </a>
      </Grid>
      <Grid item md={6} mt={isSmall ? 10 : 2.5} className="c-hero-section-img">
        <Link to="project/1" className="c-hero-section-link c-text-no-decoration">
          <img className="c-vertical-middle" src="blazon.webp" alt="NFT collection that supports Armed Forces of Ukraine"/>
          <div className="c-hero-section-img-description">
            <p className="c-font-bold c-font-14-20 c-sm-font-12-16">FEATURED PROJECT:</p>
            <p className="c-font-24-31 c-sm-font-20-26">
              "I am Ukraine" - NFT collection that supports Armed Forces of Ukraine <Icon name="Ukraine" />
            </p>
            <Box mt={1}>
              <span className="c-text-orange">
                View More
                <Icon className="c-hero-section-icon c-vertical-middle" name="link-arrow-left" color="light-orange" />
              </span>
            </Box>
          </div>
        </Link>
      </Grid>
    </Grid>
  );
}



export default HeroSections;
