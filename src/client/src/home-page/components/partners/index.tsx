import React from 'react';
import classnames from 'classnames';
import { Box, Grid } from '@mui/material';

import { PartnerInfo } from '@home-page/models';
import { Icon } from '@shared/components';

import { PARTNERS_INFO } from './text';

import st from './partners.module.css';

export const Partners = () => {
  return (
    <Box
      mt={ 10 }
    >
      <Box
        className='c-font-32-38 c-fw-500 c-font-color c-font-family-1'
        component='h3'
        mb={ 3 }
      >Our Partners</Box>

      <Grid
        container
        className="c-sm-container"
        columnSpacing={{ xs: 1, md: 1.5 }}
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
            mt={ 1.5 }
            key={ logo.id }
          >
            <a
              className={ classnames(st.partner, 'c-text-no-decoration') }
              rel="noreferrer"
              target="_blank"
              href={ url }
            >
              <div className={ classnames(st['partner-logo'], st[logo.id], 'c-flex-center c-flex-items-center') }>
                <Icon
                  name={ logo.id }
                  height={ logo.height }
                  width={ logo.width }
                />
              </div>

              <Box
                className={ classnames(st.title, 'c-font-16-22 c-font-bold c-text-center') }
                mt={ 2.5 }
              >{ title }</Box>

              <div className={ classnames(st.subtitle, 'c-font-14-19 c-text-center') }>{ subTitle }</div>
            </a>
          </Grid>
        )) }
      </Grid>
    </Box>
  );
};
