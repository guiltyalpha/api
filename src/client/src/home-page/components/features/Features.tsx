import React from 'react';
import {Grid, useMediaQuery, useTheme} from "@mui/material";
import {Icon} from "@shared/components";
import Box from "@mui/material/Box";

function Features() {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Grid container
      mt={isSmall ? 5.5 : 18}
      className="c-container c-sm-container c-features"
      columnSpacing={{ xs: 1, md: 8, lg: 14 }}
      alignItems="flex-start"
    >
      <Grid item md={4} mt={isSmall ? 5.5 : 2.5}>
        <Icon name="feature" color="orange" size="28"/>
        <Box mt={4}>
          <p className="c-font-24-31 c-sm-font-20-26">Marketing</p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-16-22">CPAD is a platform that helps young artists to promote their projects.</p>
        </Box>
      </Grid>
      <Grid item md={4} mt={isSmall ? 5.5 : 2.5}>
        <Icon name="feature" color="orange" size="28"/>
        <Box mt={4}>
          <p className="c-font-24-31 c-sm-font-20-26">Marketplace <span className="c-text-orange c-font-12-18">COMING SOON</span></p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-16-22">
            A place where investors can get digital creations and support talented artists.
          </p>
        </Box>
      </Grid>
      <Grid item md={4} mt={isSmall ? 5.5 : 2.5}>
        <Icon name="feature" color="orange" size="28"/>
        <Box mt={4}>
          <p className="c-font-24-31 c-sm-font-20-26">CPAD Community <span className="c-text-orange c-font-12-18">COMING SOON</span></p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-16-22">
            CPAD plan is to unite NFT evangelists and become a community governed platform that will help to develop it.
          </p>
        </Box>
      </Grid>
    </Grid>
  );
}



export default Features;
