import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.scss';
import './index.css';
import reportWebVitals from './reportWebVitals';
import { ThemeProvider } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import TagManager from 'react-gtm-module';
import { hotjar } from 'react-hotjar';
import { install } from 'ga-gtag';

import { store } from './store/store';
import Header from './core/components/header/Header';
import Icons from './core/components/icons/Icons';
import Footer from './core/components/footer/Footer';
import ScrollHandler from './core/components/scroll/ScrollHandler';
import Home from './home-page/components/home/Home';
import Project from './project-page/components/project/Project';
import { PrivacyPolicy } from './privacy-policy-page';
import { TermsAndCondition } from './terms-and-condition-page';
import NotFound from './core/components/not-found/NotFound';
import Dashboard from './dashboard-page/components/dashboard/Dashboard';
import { LoggerService } from './core/services';

const theme = createTheme({
  typography: {
    fontFamily: [
      'DM Sans',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1280,
      xl: 1536,
    },
  },
});

if (process.env.REACT_APP_ENVIRONMENT === 'prod') {
  install(process.env.REACT_APP_GTAG);
  TagManager.initialize({ gtmId: process.env.REACT_APP_GTM });
  hotjar.initialize(process.env.REACT_APP_HJID, process.env.REACT_APP_HJSV);
  LoggerService.log('GTM and Hotjar are initialised');
}

ReactDOM.render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <BrowserRouter>
          <Icons />
          <Header />
          <ScrollHandler />
          <Routes>
            <Route path="/" exact element={<Home />} />
            <Route path="/project/:id" exact element={<Project />} />
            <Route path="/dashboard" exact element={<Dashboard />} />
            <Route path="/terms-and-condition" exact element={<TermsAndCondition />} />
            <Route path="/privacy-policy" exact element={<PrivacyPolicy />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
  document.getElementById('root'),
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
