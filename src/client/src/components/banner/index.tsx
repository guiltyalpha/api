import classNames from 'classnames';
import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import { Icon } from '@components';
import { updateIsBunnerClosed } from '@store/reducers';

import st from './banner.module.css';

export const Banner = () => {
  const dispatch = useDispatch();

  return (
    <section className={ st.wrapper }>
      <div className={ classNames(st.content, 'c-user-select-none') }>
        {/* <div className={ st.image }>
          <img src="" alt="" />
        </div> */}

        <p className={ classNames('c-font-16-22 c-fw-500') }>Online meetup of KOLs among launchpads – Wednesday, September 7th.</p>

        <Link
          className={ classNames(st.link, 'c-font-16-22 c-fw-500') }
          to="/event/online-meetup"
        >
          Learn More
        </Link>
      </div>

      <button
        className={ st.close }
        type="button"
        onClick={ () => dispatch(updateIsBunnerClosed(true)) }
      >
        <Icon
          name="menu-close"
          height="17"
          width="17"
        />
      </button>
    </section>
  );
};
