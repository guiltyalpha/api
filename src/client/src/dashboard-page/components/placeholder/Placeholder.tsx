import React from 'react';

import './Placeholder.scss';
import { HelperService } from '@shared/services';
import { Box, Grid } from '@mui/material';
import { Button } from '@shared/components';
import { NavLink } from 'react-router-dom';

function Placeholder() {
  const isSmall = HelperService.isSmallBP()();

  return (
    <section className="c-placeholder c-sm-container">
      <Box className="c-font-40-48 c-sm-font-28-34" mt={isSmall ? 5 : 15}>
        Claim available tokens
      </Box>
      <div className="c-placeholder-container">
        <Grid container
          className="c-sm-container"
          columnSpacing={{ xs: 1, md: 3 }}
          alignItems="stretch"
        >
          {[['block'], ['none', 'block', 'block', 'block'], ['none', 'none', 'none', 'block']].map((toHide, index) => (
            <Grid item lg={4} sm={6} xs={12} mt={3.75} key={index} sx={{ display: toHide }}>
              <Box className="c-placeholder-box" />
            </Grid>
          ))}
        </Grid>
        <div className="c-placeholder-info c-text-center">
          <Box className="c-font-28-36" mt={16}>You haven&#39;t participated in projects</Box>
          <Box className="c-font-20-28" mt={2} mb={4}>Start by reviewing and participating in ongoing and upcoming projects</Box>
          <NavLink className="c-mobile-link c-font-24-31 c-text-no-decoration" to="/#upcoming-project">
            <Button type="primary">View Projects</Button>
          </NavLink>

        </div>
      </div>
    </section>
  );
}

export default Placeholder;
