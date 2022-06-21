import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Box, Grid } from '@mui/material';

import './HeroSection.scss';
import { Button, Icon } from '@shared/components';
import { HelperService } from '@shared/services';
import { HeroSectionData } from '@home-page/models';

type Props = {
  data: HeroSectionData
}

export const HeroSections = ({
  data,
}: Props) => {
  const isSmall = HelperService.isSmallBP()();
  const { hash } = useLocation();

  useEffect(() => {
      setTimeout(() => {
        if (hash) {
          const element = document.querySelector(hash);

          element.scrollIntoView();
        }

        const boxes = Array.from(document.querySelectorAll('.c-hidden'));

        boxes.forEach((box) => {
          box.classList.remove('c-hidden');
        });
      }, 100);
  }, []);

  return (
    <section className="c-wrap">
      <Grid
        container
        className="c-sm-container c-hero-section"
        columnSpacing={{ xs: 1, md: 3 }}
        justifyContent="center"
        alignItems="center"
      >
        <Grid item md={6} mt={isSmall ? 0 : 5}>
          <h2 className="c-font-bold c-font-48-51 c-sm-font-36-42">Marketplace for ideas of the future</h2>
          <p className="c-font-16-22">
            Our goal is to create a platform that will help to cover fundraising and marketing activities
            for young and talented creators.
          </p>
          <a href="#upcoming-project" className="c-text-no-decoration">
            <Button type="primary" className="c-button">See Upcoming Sales</Button>
          </a>
        </Grid>

        { data && (
          <Grid
            className="c-hero-section-img"
            mt={ isSmall ? 10 : 2.5 }
            md={ 6 }
            item
          >
            <Link
              to={`project/${ data.linkTitle }`}
              className="c-hero-section-link c-text-no-decoration"
            >
              { data.image && (
                <img
                  className="c-vertical-middle"
                  src={ data.image }
                  alt="NFT collection that supports Armed Forces of Ukraine"
                />
              ) }

              { data.description && (
                <div className="c-hero-section-img-description">
                  <p className="c-font-bold c-font-14-20 c-sm-font-12-16">FEATURED PROJECT:</p>

                  <p className="c-font-24-31 c-sm-font-20-26">
                    { data.description }
                  </p>

                  <Box mt={ 1 }>
                    <span className="c-text-orange">
                      View More
                      <Icon className="c-hero-section-icon c-vertical-middle" name="link-arrow-left" color="light-orange"/>
                    </span>
                  </Box>
                </div>
              ) }
            </Link>
          </Grid>
        ) }
      </Grid>
    </section>
  );
}
