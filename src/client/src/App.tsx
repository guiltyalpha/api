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
  NotFound,
  Launcher,
  Project,
  Loyalty,
  Event,
  Home,
} from '@pages';

import {
  Icons,
  Sidebar,
  Scroll,
  Banner,
  Header,
  Loader,
  Footer,
  CookiePopup,
} from '@components';

import { isDesktop } from 'react-device-detect';

import st from './app.module.css';

export const App = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const scrollTo = useRef(null);

  const app = useSelector((state: RootState) => state.app);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    if(scrollTo.current && isLoaded) {
      scrollTo.current(0);
    }
  }, [location]);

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
          {/* { !app.isBunnerClosed && <Banner/> } */}

          <Header />

          <div className={ st['content-wrapper'] }>
            { !location.pathname.includes('whitelisting') && <Sidebar /> }

            <div className={ st.content }>
              <Scroll
                scrollTo={ scrollTo }
                overflow-behavior="{ x: 'h', y: 's' }"
              >
                <div className={ st['pages-wrapper'] }>
                  <Routes>
                    <Route path="/" element={ <Home /> }/>
                    <Route path="/project/:id" element={ <Project /> } />
                    { isDesktop && <Route path="/dashboard" element={ <Dashboard /> } /> }
                    <Route path="/whitelisting/:projectLinkTitle" element={ <Whitelisting /> } />
                    <Route path="/terms-and-condition" element={ <TermsAndCondition /> } />
                    <Route path="/privacy-policy" element={ <PrivacyPolicy /> } />
                    <Route path="/launcher" element={ <Launcher /> } />
                    <Route path="/loyalty" element={ <Loyalty /> } />
                    {/* <Route path="/event/:eventLinkTitle" element={ <Event /> } /> */}
                    <Route path="/404" element={ <NotFound />} />
                    <Route path="/:param" element={ <Shortener /> } />
                    <Route path="*" element={ <NotFound /> } />
                  </Routes>

                  { !location.pathname.includes('whitelisting') && <Footer /> }
                </div>
              </Scroll>
            </div>
          </div>
        </div>
      ) }
    </>
  );
};
