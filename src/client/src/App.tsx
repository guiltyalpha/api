import React, { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import { LoggerService, NetworksService } from './core/services';
import { updateNetworks } from '@store/reducers/wallet';

import Dashboard from './dashboard-page/components/dashboard/Dashboard';
import ScrollHandler from './core/components/scroll/ScrollHandler';
import Project from './project-page/components/project/Project';
import { TermsAndCondition } from './terms-and-condition-page';
import NotFound from './core/components/not-found/NotFound';
import { PrivacyPolicy } from './privacy-policy-page';
import Header from './core/components/header/Header';
import Footer from './core/components/footer/Footer';
import Home from './home-page/components/home/Home';
import Shortener from './shortener/components/project/Shortener';
import Whitelisting from './whitelisting/components/whitelisting/Whitelisting';
import Icons from './core/components/icons/Icons';
import { Loader } from '@shared/components';
import { isDesktop } from 'react-device-detect';

import st from './app.module.css';

export const App = () => {
  const dispatch = useDispatch();

  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      try {
        const networks = await NetworksService.getNetworks();
        console.log(networks);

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

      <div className={ st.wrapper }>
        <Header />

        <ScrollHandler />

        <div className={ st.content }>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/project/:id" element={<Project />} />
            { isDesktop && <Route path="/dashboard" element={<Dashboard />} /> }
            <Route path="/whitelisting/:projectLinkTitle" element={<Whitelisting />} />
            <Route path="/terms-and-condition" element={<TermsAndCondition />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="/:param" element={<Shortener />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <Footer />
      </div>

      { !isLoaded && <Loader /> }
    </>
  );
};

export default App;

