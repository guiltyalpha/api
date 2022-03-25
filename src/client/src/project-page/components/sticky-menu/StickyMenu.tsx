import React from 'react';

import './StickyMenu.scss';
import { Button, Icon } from '@shared/components';
import { Box } from '@mui/material';
import { GetProject } from '@common/interfaces';
import { DateService } from '@shared/services';

function StickyMenu(props: { data: GetProject }) {
  const { projectStartAt } = props.data;

  const onBuy = () => {
    // eslint-disable-next-line no-console
    console.log('Buy button');
  };

  return (
    <div className="c-sticky-menu">
      <div className="c-font-40-48 c-flex c-flex-items-center c-flex-end">
        <Icon name="busd" size="36" />
        <Box ml={1.25}>100 BUSD</Box>
      </div>
      <Box mt={2}>
        {projectStartAt && (
          <Box mt={1.25} className="c-flex-between">
            <span className="c-text-gray c-font-16-22">Sale date:</span>
            <span className="c-font-16-22">{DateService.formatDate(projectStartAt)}</span>
          </Box>
        )}
        <Box mt={1.25} className="c-flex-between">
          <span className="c-text-gray c-font-16-22">Price:</span>
          <span className="c-font-16-22">{'1 {TKN} = 10.44 BUSD'}</span>
        </Box>
        <Box mt={1.25} className="c-flex-between">
          <span className="c-text-gray c-font-16-22">Min/Max allocation:</span>
          <span className="c-font-16-22">1,000 / 10,000 BUSD</span>
        </Box>
        <Box mt={1.25} className="c-flex-between">
          <span className="c-text-gray c-font-16-22">Available allocation:</span>
          <span className="c-font-16-22">5,000 BUSD</span>
        </Box>
        <>
          <Box mt={3.75} className="c-flex-between">
            <span className="c-font-16-22">75,200 / 100,000 BUSD</span>
            <span className="c-font-16-22">75.2%</span>
          </Box>
          <Box mt={0.5} className="c-progress-bar">
            <div className="c-progress" style={{ width: '75.2%', }} />
          </Box>
        </>
        <Box mt={2.5}>
          <Button className="c-full-width" type="primary" onClick={onBuy}>
            Buy
          </Button>
        </Box>
      </Box>
    </div>
  );
}

export default StickyMenu;
