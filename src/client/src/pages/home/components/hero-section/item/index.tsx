import React from 'react';
import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import { HeroSectionData } from '@common/interfaces';
import { Button, Image } from '@components';

type Props = {
  data: HeroSectionData
}

import st from '../hero.module.css';

export const Item = ({
  data,
}: Props) => {
  return (
    <div className={ st.wrapper }>
      <div className={ st.content }>
        <div className={ st.text }>
          <p className={ classNames(st.type, 'c-font-family-1 c-font-14-19 c-fw-500 c-letter-spacing-2 c-uppercase') }>Featured Project</p>

          <Box
            className="c-font-family-1 c-font-48-56 c-fw-500 c-font-color"
            component="p"
            mt={ 1.75 }
          >
            { data.projectName }
          </Box>

          <Box
            className="c-font-family-1 c-font-20-24 c-font-color"
            component="p"
            mt={ 1.75 }
          >
            { data.description }
          </Box>

          <Box
            mt={ 4.75 }
          >
            <Link
              className="c-text-decoration-none"
              to={ `project/${ data.linkTitle }` }
            >
              <Button
                type='primary'
              >Go to the Project</Button>
            </Link>
          </Box>
        </div>

        { data.image && (
          <div className={ st.img }>
            <Image src={ data.image } alt={ data.projectName } size="140" />
          </div>
        ) }
      </div>

      <div className={ st.decor }>
        { data.image && (
          <img src={ data.image } alt={ data.projectName } />
        ) }
      </div>
    </div>
  );
};
