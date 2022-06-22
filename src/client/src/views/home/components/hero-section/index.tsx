import React from 'react';
import { Box } from '@mui/material';

import { HeroSectionData } from '../../models';

import st from './hero.module.css';

type Props = {
  data: HeroSectionData
}

export const HeroSections = ({
  data,
}: Props) => {
  return (
    <Box
      className="c-wrap"
      component="section"
      mt={ 6.87 }
    >
      <div className={ st.wrapper }>

        <div className={ st.decor }>
          { data.image && (
            <img src={ data.image } alt="change this" />
          ) }
        </div>
      </div>
    </Box>
  );
}
