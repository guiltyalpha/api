import React from 'react';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';
import classnames from 'classnames';
import { useSelector } from 'react-redux';

import { RootState } from '@store/store';
import { Button } from '@shared/components';
import { Decor } from '@core/components';

import st from './not-found.module.css';

export const NotFound = () => {
  const app = useSelector((state: RootState) => state.app);

  return (
    <section className={ classnames(st.wrapper, 'c-wrap') }>
      <div className={ st.content }>
        <Box
          className="c-font-36-42 c-sm-font-40-48 c-md-font-48-56 c-font-family-1 c-font-color"
          component="h1"
          sx={ { fontWeight: 500 } }
        >
          404
          <br/>
          Page not found...
        </Box>

        <Box
          className="c-font-20-28 c-font-family-2 c-font-color"
          component="p"
          mt={ 2 }
          mb={ 5 }
        >
          Sorry, the page you are looking for doesn't exist or has been moved.
        </Box>

        <Link to="/" className="c-text-no-decoration">
          <Button type="primary">Back to Homepage</Button>
        </Link>
      </div>

      { app.theme === 'dark' && <Decor icon /> }
    </section>
  );
}
