import React from 'react';
import classnames from 'classnames';
import { Box, Grid } from '@mui/material';

import { PARTNERS_INFO } from '@home-page/components/partners/text';
import { PartnerInfo } from '@home-page/models';
import { Icon } from '@shared/components';
import { HelperService } from '@shared/services';

import st from './partners.module.css';

function Partners() {
  const isSmall = HelperService.isSmallBP()();

  return (
    <Box
      mt={ isSmall ? 0 : 8 }
      pt={ 10 }
    >
      <h3 className="c-sm-container c-font-40-48 c-sm-font-28-34">Our Partners</h3>

      <Grid
        container
        className="c-sm-container"
        columnSpacing={{ xs: 1, md: 3 }}
        alignItems="stretch"
      >
        { PARTNERS_INFO.map(({ logo, title, subTitle, url }: PartnerInfo) => (
          <Grid
            className={ st.item }
            item
            lg={ 3 }
            md={ 4 }
            sm={ 6 }
            xs={ 12 }
            mt={ 3.75 }
            key={ logo.id }
          >
            <a
              className={ classnames(st.partner, 'c-text-no-decoration') }
              rel="noreferrer"
              target="_blank"
              href={ url }
            >
              <div className={ classnames(st['partner-logo'], 'c-flex-center c-flex-items-center') }>
                <Icon
                  name={ logo.id }
                  height={ logo.height }
                  width={ logo.width }
                />
              </div>

              <Box
                className="c-font-16-22 c-font-bold c-text-black c-text-center"
                mt={ 2.5 }
              >{ title }</Box>

              <div className="c-font-16-22 c-text-gray c-text-center">{ subTitle }</div>
            </a>
          </Grid>
        )) }
      </Grid>
    </Box>
  );
}

export default Partners;
