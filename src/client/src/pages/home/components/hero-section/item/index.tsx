import React from 'react';
import { Box } from '@mui/material';
import classNames from 'classnames';
import { useNavigate } from'react-router-dom';

import { HeroSectionData } from '@common/interfaces';
import { Button, Image } from '@components';

type Props = {
  data: HeroSectionData
}

import st from '../hero.module.css';

export const Item = ({
  data,
}: Props) => {
  let navigate = useNavigate();

  return (
    <div
      className={ st.wrapper }
      onClick={ () => {
        navigate(`project/${ data.linkTitle }`)
      }}
    >
      <div className={ st.content }>
        <div className={ st.text }>
          <p className={ classNames(st.type, 'c-font-14-19 c-fw-500 c-letter-spacing-2 c-uppercase') }>Featured Project</p>

          <Box
            className="c-font-48-56 c-fw-500 c-font-color"
            component="p"
            mt={ 1.75 }
          >
            { data.projectName }
          </Box>

          <Box
            className="c-font-20-24 c-font-color"
            component="p"
            mt={ 1.75 }
          >
            { data.description }
          </Box>

          <Box
            mt={ 4.75 }
          >
            <Button
              style="primary"
            >Go to the Project</Button>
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
