import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './index.scss';
import './index.css';
import reportWebVitals from './reportWebVitals';
import { ThemeProvider } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import TagManager from 'react-gtm-module';
import { hotjar } from 'react-hotjar';
import { install } from 'ga-gtag';
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

import { store } from './store/store';
import { LoggerService } from './core/services';
import { App } from './App';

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

  Sentry.init({
    dsn: process.env.REACT_APP_SENTRY_DNS,
    integrations: [new BrowserTracing()],
    environment: process.env.REACT_APP_ENVIRONMENT,
    tracesSampleRate: 1.0,
  });
}

console.log('REACT_APP_ENDPOINT_HOST', process.env.REACT_APP_API_HOST);
console.log('REACT_APP_SENTRY_DNS', process.env.REACT_APP_SENTRY_DNS);
console.log('REACT_APP_ENVIRONMENT', process.env.REACT_APP_ENVIRONMENT);
console.log('REACT_APP_HJSV', process.env.REACT_APP_HJSV);

ReactDOM.render(
  <React.StrictMode>
    <Provider store={ store }>
      <ThemeProvider theme={ theme }>
        <BrowserRouter>
          <App/>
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
