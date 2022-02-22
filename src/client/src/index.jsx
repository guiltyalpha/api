import React from 'react';
import ReactDOM from 'react-dom';
import './index.scss';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Install from "./home/components/install/Install";
import Home from './home/components/home/Home';
import Header from "./core/components/header/Header";
import Icons from "./core/components/icons/Icons";
import Footer from "./core/components/footer/Footer";
// import Balance from "./home/components/balance/Balance";

ReactDOM.render(
  <React.StrictMode>
    <BrowserRouter>
      <Icons />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="install" element={<Install />} />
        {/*<Route path="balance" element={<Balance />} />*/}
      </Routes>
      <Footer />
    </BrowserRouter>,
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
