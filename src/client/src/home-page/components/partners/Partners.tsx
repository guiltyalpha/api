import React from 'react';
import { Box, Grid } from '@mui/material';

import './Partners.scss';
import { PARTNERS_INFO } from '@home-page/components/partners/text';
import { PartnerInfo } from '@home-page/models';
import { Icon } from '@shared/components';
import { HelperService } from '@shared/services';

function Partners() {
  const isSmall = HelperService.isSmallBP()();

  return (
    <Box mt={isSmall ? 0 : 8} pt={10}>
      <h3 className="c-sm-container c-font-40-48 c-sm-font-28-34">Our Partners</h3>
      <Grid container
            className="c-sm-container"
            columnSpacing={{ xs: 1, md: 3 }}
            alignItems="stretch"
      >
        {PARTNERS_INFO.map(({ logo, title, subTitle, url }: PartnerInfo) => (
          <Grid item xl={3} lg={4} sm={6} xs={12} key={logo.id} mt={3.75}>
            <a href={url} className="c-partner c-text-no-decoration" target="_blank" rel="noreferrer">
              <div className="c-partner-logo c-flex-center c-flex-items-center">
                <Icon name={logo.id} height={logo.height} width={logo.width} />
              </div>
              <Box className="c-font-16-22 c-font-bold c-text-black c-text-center" mt={2.5}>{title}</Box>
              <div className="c-font-16-22 c-text-gray  c-text-center">{subTitle}</div>
            </a>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default Partners;
