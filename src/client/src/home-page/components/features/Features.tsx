import React from 'react';
import './Features.scss';
import {Grid} from "@mui/material";
import {Icon} from "@shared/components";
import Box from "@mui/material/Box";

function Features() {
  return (
    <Grid container
      mt={18}
      className="c-container c-features"
      columnSpacing={{ xs: 1, md: 3 }}
      alignItems="flex-start"
    >
      <Grid item md={4} mt={2.5}>
        <Icon name="feature" color="orange" size="28"/>
        <Box mt={4}>
          <p className="c-font-24-31">Feature</p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-16-22">Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet sint. Velit officia consequat duis </p>
        </Box>
      </Grid>
      <Grid item md={4} mt={2.5}>
        <Icon name="feature" color="orange" size="28"/>
        <Box mt={4}>
          <p className="c-font-24-31">Feature</p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-16-22">Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet sint. Velit officia consequat duis </p>
        </Box>
      </Grid>
      <Grid item md={4} mt={2.5}>
        <Icon name="feature" color="orange" size="28"/>
        <Box mt={4}>
          <p className="c-font-24-31">Feature</p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-16-22">Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet sint. Velit officia consequat duis </p>
        </Box>
      </Grid>
    </Grid>
  );
}



export default Features;
