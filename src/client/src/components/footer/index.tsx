import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import classnames from 'classnames';
import { Box } from '@mui/material';

import { updateTheme } from '@store/reducers';
import {
  Icon,
  Button,
  SocialMedia,
  Subscription,
} from '@components';

import { SOCIAL_MEDIA_LINKS } from '@components/social-media/text';

import { RootState } from '@store/store';
import { PRODUCTS_LINKS, KNOWLEDGE_BASE_LINKS } from './models';
import { Menu } from './components/menu';

import st from './footer.module.css';

export const Footer = () => {
  const dispatch = useDispatch();
  const app = useSelector((state: RootState) => state.app);

  return (
    <footer className={ st.footer }>
      <section className={ st.section }>
        <Link to="/" className={ st.logo }>
          <Icon name="logo" height="24" width="140" />
        </Link>

        <p className={ classnames(st['copyright-text'], 'c-font-12-16') }>© 2022 AlphaGuilty.</p>

        <div className={ classnames(st.nav, 'c-font-12-16') }>
          <Link
            to="/terms-and-condition"
            className={ st.link }
          >Terms of Service</Link>

          <p className={ st.divider }>|</p>

          <Link to="/privacy-policy" className={ classnames(st.link, 'c-font-12-16') }>Privacy Policy</Link>
        </div>

        <Box mt={ 1 }>
          <Button
            type="primary"
            size="small"
            onClick={ () => dispatch(updateTheme(app.theme === 'dark' ? 'light' : 'dark')) }
          >Change theme</Button>
        </Box>
      </section>

      <section className={ st.section }>
        <h3 className={ classnames(st.title, 'c-font-16-22') }>Product</h3>

        <Menu links={ PRODUCTS_LINKS } />
      </section>

      <section className={ st.section }>
        <h3 className={ classnames(st.title, 'c-font-16-22') }>Knowledge base</h3>

        <Menu links={ KNOWLEDGE_BASE_LINKS } />
      </section>

      <section className={ classnames(st.section, st.email) }>
        <h3 className={ classnames(st.title, 'c-font-16-22') }>Subscribe to our newsletter</h3>

        <Subscription />

        <Box mt={ 1.5 }>
          <SocialMedia
            size="20"
            align="left"
            twitter={ SOCIAL_MEDIA_LINKS.twitter }
            telegram={ SOCIAL_MEDIA_LINKS.telegram }
            discord={ SOCIAL_MEDIA_LINKS.discord }
            medium={ SOCIAL_MEDIA_LINKS.medium }
          />
        </Box>
      </section>
    </footer>
  );
};
