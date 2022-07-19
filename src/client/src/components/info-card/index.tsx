import React from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';
import { useSelector } from 'react-redux';

import { RootState } from '@store/store';
import { Button, Decor, Icon } from '@components';

import st from './info-card.module.css';

type Props = {
  icon?: string
  title: string
  subTitle: string
  subTitle2?: string
  actionName: string
  href?: string
  loading?: boolean
  onClick?: () => void
}

export const InfoCard = ({
  icon,
  title,
  subTitle,
  subTitle2,
  actionName,
  href,
  loading,
  onClick
}: Props) => {
  const app = useSelector((state: RootState) => state.app);

  return (
    <section className={ classnames(st.wrapper, 'c-wrap') }>
      <div className={ st.content }>
        { icon && (
          <Box
            className={ st.icon }
            mb={ 4.8 }
          >
            <Icon
              name={ icon }
              size="24"
            />
          </Box>
        ) }

        <Box
          className="c-font-32-38 c-sm-font-48-56 c-font-color"
          component="h1"
          sx={ { fontWeight: 500 } }
        >
          { title }
        </Box>

        <Box
          className="c-font-14-19 c-sm-font-20-28 c-font-color"
          component="p"
          mt={ 2 }
        >
          { subTitle }
        </Box>

        <Box
          className="c-font-14-19 c-sm-font-20-28 c-font-color"
          component="p"
        >
          { subTitle2 }
        </Box>


        { actionName && href && (
          <Box mt={ 5 }>
            <Button
              style="primary"
              href={ href }
              loading={ loading }
              target='_self'
            >{ actionName }</Button>
          </Box>
        ) }

        { actionName && onClick && (
          <Box mt={ 5 }>
            <Button
              style="primary"
              loading={ loading }
              onClick={ onClick }
            >{ actionName }</Button>
          </Box>
        ) }
      </div>

      { app.theme === 'dark' && <Decor icon /> }
    </section>
  );
};
