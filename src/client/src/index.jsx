import React from 'react';
import ReactDOM from 'react-dom';
import './index.scss';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import Header from './core/components/header/Header';
import Icons from './core/components/icons/Icons';
import Footer from './core/components/footer/Footer';
import ScrollToTopService from './core/services/ScrollToTopService';
import Home from './home-page/components/home/Home';
import Project from './project-page/components/project/Project';
import NotFound from './core/components/not-found/NotFound';

ReactDOM.render(
  <React.StrictMode>
    <BrowserRouter>
      <Icons />
      <Header />
      <ScrollToTopService />
      <Routes>
        <Route path="/" exact element={<Home />} />
        <Route path="/project/:id" exact element={<Project />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
