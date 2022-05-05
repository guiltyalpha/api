import React from 'react';
import { Button, Card } from '@shared/components';
import { Box, Grid } from '@mui/material';
import { HelperService } from '@shared/services';

function ClaimGrid(props: { list: any[] }) {
  const isSmall = HelperService.isSmallBP()();

  return (
    <Box mt={isSmall ? 0 : 8} pt={10}>
      <h3 className="c-sm-container c-font-40-48 c-sm-font-28-34">Claim available tokens</h3>
      <Grid container
        className="c-sm-container"
        columnSpacing={{ xs: 1, md: 3 }}
        alignItems="stretch"
      >
        {props.list?.length && props.list.map((_, index) => (
          <Grid item xl={3} lg={4} sm={6} xs={12} key={index} mt={3}>
            <Card
              status="WHITELISTING CLOSED"
              imgUrl="https://cnlp-public-dev.s3.amazonaws.com/tsEf1_PfXg.jpeg"
              imgAlt="project image"
              title="HapeBeast: the Bored Apes collection of the Metaverse"
              info={
                <Button type="primary" className="c-full-width">Claim Tokens</Button>
              }
            >
              <div className="c-full-width">
                <div className="c-flex-between">
                  <div className="c-font-16-22 c-font-bold">Available now:</div>
                  <div className="c-font-16-22">{'1 TKN'}</div>
                </div>
                <Box className="c-flex-between" mt={1.25}>
                  <div className="c-font-16-22 c-font-bold">Claimed:</div>
                  <div className="c-font-16-22">{'0 TKN'}</div>
                </Box>
                <Box className="c-flex-between" mt={1.25}>
                  <div className="c-font-16-22 c-font-bold">Next claim:</div>
                  <div className="c-font-16-22">March 20, 16:00 UTC</div>
                </Box>
                <Box className="c-flex-between" mt={1.25}>
                  <div className="c-font-16-22 c-font-bold">Total::</div>
                  <div className="c-font-16-22">{'0 TKN'}</div>
                </Box>
              </div>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ClaimGrid;
