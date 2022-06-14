import React, { ReactElement } from 'react';
import classnames from 'classnames';

import { Box, Grid } from '@mui/material';
import { Card } from '@shared/components';

import st from './placeholder.module.css';

type Props = {
  title?: string
  subtitle?: string
  children?: ReactElement | string
  loaded?: boolean
}

export const Placeholder = ({
  title,
  subtitle,
  children,
  loaded,
}: Props) => {
  return (
    <section className={ classnames(st.placeholder, 'c-sm-container') }>
      { title &&
        <Box
          className={ classnames( st.title, 'c-font-16-22 c-sm-font-20-26 c-font-family-1 text-center') }
          sx={ { fontWeight: 400 } }
        >
          <span>
            { title }
          </span>

          <span>
            { subtitle }
          </span>
        </Box>
      }

      <Grid container
        className="c-sm-container"
        columnSpacing={ { xs: 1, md: 3 } }
        rowSpacing={ { xs: 1, md: 3 } }
        alignItems="stretch"
      >
        {[['block'], ['none', 'block', 'block', 'block'], ['none', 'none', 'none', 'block']].map((toHide, index) => (
          <Grid
            className="c-flex"
            item
            lg={ 4 }
            sm={ 6 }
            xs={ 12 }
            key={ index }
            sx={{ display: toHide }}
          >
            <Card
              loaded={ loaded }
            />
          </Grid>
        )) }
      </Grid>

      { children && loaded && (
        <div className={ classnames(st.info, 'c-font-16-22 c-sm-font-20-26 c-font-family-1 text-center') }>
          { children }
        </div>
      ) }
    </section>
  );
};

Placeholder.defaultProps = {
  loaded: true
};
