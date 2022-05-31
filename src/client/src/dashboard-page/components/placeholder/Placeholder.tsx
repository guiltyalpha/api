import React, { ReactElement } from 'react';

import './Placeholder.scss';
import { HelperService } from '@shared/services';
import { Box, Grid } from '@mui/material';
import { Button } from '@shared/components';
import { NavLink } from 'react-router-dom';

function Placeholder(props: {title?: string, children: ReactElement | string, subTitle?: string, buttonRedirect?: boolean}) {
  const isSmall = HelperService.isSmallBP()();

  return (
    <section className="c-placeholder c-sm-container">
      {!!props.title &&
        <Box
          className="c-font-28-36 c-sm-font-20-26"
          mt={ isSmall ? 5 : 15 }
          sx={ {fontWeight: 700 } }
        >
          {props.title}
        </Box>
      }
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
          <Box
            className="c-font-28-36"
            mt={ 16 }
            sx={ {fontWeight: 500 } }
          >{props.children}</Box>

          {!!props.subTitle && <Box className="c-font-20-28" mt={2} mb={4}>{props.subTitle}</Box>}

          {!!props.buttonRedirect &&
            <NavLink className="c-mobile-link c-font-24-31 c-text-no-decoration" to="/#upcoming-project">
              <Button type="primary">View Projects</Button>
            </NavLink>
          }
        </div>
      </div>
    </section>
  );
}

export default Placeholder;
