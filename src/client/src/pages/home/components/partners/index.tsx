import React from 'react';
import classnames from 'classnames';
import { Box, Grid } from '@mui/material';

import { Icon } from '@components';

import { PartnerInfo } from '../../models';
import { PARTNERS_INFO } from './text';

import st from './partners.module.css';
import { PartnersData } from '@common/interfaces';

export const Partners = (props: { partners: PartnersData[] }) => {
  console.log(props.partners);
  return (
    <Box
      className="c-wrap"
      mt={ { xs: 3, sm: 4.5 } }
    >
      <Box
        className='c-font-20-24 c-sm-font-32-38 c-fw-500 c-font-color'
        component='h3'
      >Our Partners</Box>

      <Grid
        container
        columnSpacing={ { xs: 1.5 } }
        alignItems="stretch"
      >
        { props.partners.map(({ id, image, title, description, link }: PartnerInfo) => (
          <Grid
            className={ st.item }
            item
            md={ 3 }
            sm={ 6 }
            xs={ 12 }
            mt={ 1.5 }
            key={ id }
          >
            <a
              className={ classnames(st.partner, 'c-text-no-decoration') }
              rel="noreferrer"
              target="_blank"
              href={ link }
            >
              <div className={ classnames(st['partner-logo']) }>
                <img className="c-vertical-middle" src={ image } alt="partner image"/>
              </div>

              <Box
                className={ classnames(st.title, 'c-font-16-22 c-font-bold c-text-center') }
                mt={ 2.5 }
              >{ title }</Box>

              <div className={ classnames(st.subtitle, 'c-font-14-19 c-text-center') }>{ description }</div>
            </a>
          </Grid>
        )) }
      </Grid>
    </Box>
  );
};
