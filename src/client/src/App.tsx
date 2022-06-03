import React, { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import { LoggerService, NetworksService } from './core/services';
import { updateNetworks } from '@store/reducers/wallet';

import Dashboard from './dashboard-page/components/dashboard/Dashboard';
// import ScrollHandler from './core/components/scroll/ScrollHandler';
import Project from './project-page/components/project/Project';
import { TermsAndCondition } from './terms-and-condition-page';
import NotFound from './core/components/not-found/NotFound';
import { PrivacyPolicy } from './privacy-policy-page';
import Header from './core/components/header/Header';
import Footer from './core/components/footer/Footer';
import Home from './home-page/components/home/Home';
import Shortener from './shortener/components/project/Shortener';
import Icons from './core/components/icons/Icons';
import { Sidebar } from '@core/components';
import { Loader } from '@shared/components';
import { isDesktop } from 'react-device-detect';

import st from './app.module.css';

export const App = () => {
  const dispatch = useDispatch();

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [theme, setTheme] = useState<string>('');

  useEffect(() => {
    console.log('REACT_APP_ENDPOINT_HOST', process.env.REACT_APP_ENDPOINT_HOST);
    console.log('REACT_APP_SHORTENER_HOST', process.env.REACT_APP_SHORTENER_HOST);
    console.log('REACT_APP_SENTRY_DNS', process.env.REACT_APP_SENTRY_DNS);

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

      { !isLoaded && <Loader /> }

      <div
        className={ st.wrapper }
        data-theme={ theme }
      >
        <Header />

        <button
          className={ st['theme-btn'] }
          onClick={ () => setTheme(theme === '' ? 'dark' : '') }
        >Change theme</button>

        <div className={ st['content-wrapper'] }>
          <Sidebar />

          {/* <ScrollHandler /> */}

          <div className={ st.content }>
            <Routes>
              <Route path="/" exact element={<Home />} />
              <Route path="/project/:id" exact element={<Project />} />
              { isDesktop && <Route path="/dashboard" exact element={<Dashboard />} /> }
              <Route path="/terms-and-condition" exact element={<TermsAndCondition />} />
              <Route path="/privacy-policy" exact element={<PrivacyPolicy />} />
              <Route path="/404" element={<NotFound />} />
              <Route path="/:param" exact element={<Shortener />} />
              <Route path="*" element={<NotFound />} />
            </Routes>

            <Footer />
          </div>
        </div>
      </div>
    </>
  );
}

export default App;

