import React from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import classnames from 'classnames';

import { RootState } from '@store/store';
import { Button, Decor } from '@components';

import st from './apply-section.module.css';

export const ApplySection = () => {
  const app = useSelector((state: RootState) => state.app);

  return (
    <Box
      className={ classnames(st.wrapper, 'c-wrap') }
      component="section"
    >
      <div className={ st.content }>
        <Box
          className="c-font-20-24 c-sm-font-32-38 c-md-font-48-56 c-font-color"
          component="h1"
          sx={ { fontWeight: 500 } }
        >
          Have a great project?
        </Box>

        <Box
          className={ classnames(st.text, 'c-font-14-19 c-sm-font-16-22 c-md-font-20-28  c-font-color') }
          component="p"
          mt={ 2 }
          mb={ { xs: 2.5 } }
        >
          AlphaGuilty is a community governed launchpad to help you launch your projects in a way that is fair for all.
        </Box>

        <Button
          className="c-button"
          style="secondary"
          href='https://forms.gle/71jfBWkr2rj7qrU28'
          target='_blank'
        >Get in Touch</Button>
      </div>

      { app.theme === 'dark' && <Decor icon /> }
    </Box>
  );
}

export default ApplySection;
