import React from 'react';
import { Link } from 'react-router-dom';
import classnames from 'classnames';
import { Box } from '@mui/material';

import {
  Icon,
  SocialMedia,
  Subscription,
} from '@components';

import { SOCIAL_MEDIA_LINKS } from '@components/social-media/text';

import { PRODUCTS_LINKS, KNOWLEDGE_BASE_LINKS } from './models';
import { Menu } from './components/menu';

import st from './footer.module.css';

export const Footer = () => {
  return (
    <footer className={ classnames(st['footer-wrapper']) }>
      <div className={ classnames(st.footer, 'c-wrap') }>
        <section className={ classnames(st.section, st.bl1) }>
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
        </section>

        <section className={ classnames(st.section, st.bl2) }>
          <h3 className={ classnames(st.title, 'c-font-16-22') }>Product</h3>

          <Menu links={ PRODUCTS_LINKS } />
        </section>

        <section className={ classnames(st.section, st.bl3) }>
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
      </div>
    </footer>
  );
};
