import React, { useEffect, useState, useRef } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

import { LoggerService, NetworksService } from '@services';
import { updateNetworks } from '@store/reducers';
import { RootState } from '@store/store';

import {
  TermsAndCondition,
  PrivacyPolicy,
  Whitelisting,
  Shortener,
  Dashboard,
  Project,
  NotFound,
  Home,
} from '@pages';

import {
  Icons,
  Sidebar,
  Scroll,
  Header,
  Footer,
  CookiePopup,
} from '@components';

import { Loader } from '@components';
import { isDesktop } from 'react-device-detect';

import st from './app.module.css';

export const App = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const scrollTo = useRef(null);

  const app = useSelector((state: RootState) => state.app);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    if(scrollTo.current && app.isPageLoaded) {
      scrollTo.current(0);
    }
  }, [pathname, app.isPageLoaded]);

  useEffect(() => {
    document.body.dataset.theme = app.theme;
  }, [app.theme]);

  useEffect(() => {
    (async () => {
      try {
        const networks = await NetworksService.getNetworks();

        dispatch(updateNetworks(networks));
      } catch (error) {
        LoggerService.log('Networks error');
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  return (
    <>
      <Icons />
      <CookiePopup />

      { !isLoaded ? (
        <Loader />
      ) : (
        <div className={ st.wrapper }>
          <Header />

          <div className={ st['content-wrapper'] }>
            <Sidebar />

            <div className={ st.content }>
              <Scroll
                scrollTo={ scrollTo }
                overflow-behavior="{ x: 'h', y: 's' }"
              >
                <div className={ st['pages-wrapper'] }>
                  <Routes>
                    <Route path="/" exact element={ <Home /> }/>
                    <Route path="/project/:id" exact element={ <Project /> } />
                    { isDesktop && <Route path="/dashboard" exact element={ <Dashboard /> } /> }
                    <Route path="/whitelisting/:projectLinkTitle" element={ <Whitelisting /> } />
                    <Route path="/terms-and-condition" exact element={ <TermsAndCondition /> } />
                    <Route path="/privacy-policy" exact element={ <PrivacyPolicy /> } />
                    <Route path="/404" element={ <NotFound />} />
                    <Route path="/:param" exact element={ <Shortener /> } />
                    <Route path="*" element={ <NotFound /> } />
                  </Routes>

                  <Footer />
                </div>
              </Scroll>

              { !app.isPageLoaded && <Loader /> }
            </div>
          </div>
        </div>
      ) }
    </>
  );
};

export default App;

