import React from 'react';
// import classnames from 'classnames';

import AlfaGuiltyImg from '../../../../../img/AlfaGuilty.png';

import st from './top-section.module.css';

export const TopSection = () => {
  return (
    <section className={ st.wrapper }>
      <img className={ st.image } src={ AlfaGuiltyImg } alt="AlfaGuilty"/>

      <div className="c-wrap">
        <div className={ st.content }>
          <h1 className="c-font-24-31 c-sm-font-36-42 c-lg-font-60-60 c-fw-500 c-font-color-5">
            <span className="c-font-color-3">P4A</span> multichain launcher. <span className="c-font-color-6">Get your proof of allocation</span>
          </h1>
        </div>
      </div>
    </section>
  );
};
