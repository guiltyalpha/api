import React from "react";

import './StickyMenu.scss';
import {Icon} from "@shared/components";

function StickyMenu() {
  return (
    <div className="c-sticky-menu">
      <div className="c-font-40-48">
        <Icon name="busd" size="36" className="c-vertical-middle" />
        <span className="c-vertical-middle">100,000 BUSD</span>
      </div>
    </div>
  );
}

export default StickyMenu;
