import React from 'react';
import {Box, Grid} from "@mui/material";

import './ApplySection.scss';
import {Button} from "@shared/components";
import {HelperService} from "@shared/services";

function ApplySection() {
  const isSmall = HelperService.isSmallBP();

  return (
    <Grid container mt={isSmall ? 10 : 17.5} mb={isSmall ? 10 : 17.5}
      className="c-container"
      justifyContent="center"
      alignItems="center"
    >
      <div className="c-apply-section">
        <Box mt={10}>
          <p className="c-font-bold c-font-48-51 c-sm-font-36-42 c-text-center">Have a great project?</p>
        </Box>
        <Box mt={2.5}>
          <p className="c-font-20-28 c-sm-font-16-22 c-text-center">CPAD is a community governed launchpad to help you launch your projects in a way that is fair for all.</p>
        </Box>
        <Box mt={5}>
          <a className="c-button-link" href="https://docs.google.com/forms/d/e/1FAIpQLSdkyjlbqQti9UV90z40F_mNkcH4exwaL-oXPWWUZlH3QiVyAQ/viewform" target="_blank" rel="noreferrer" >
            <Button type="secondary" className="c-button">Apply for INO/IDO</Button>
          </a>
        </Box>
      </div>
    </Grid>
  );
}

export default ApplySection;
