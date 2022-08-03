import React from 'react';

import { GetEvent } from '@common/interfaces';

import { Markdown } from '@components';
import { HelperService } from '@services';

type Props = {
  eventData: GetEvent
};

export const Footer = ({
  eventData,
}: Props) => {
  return (
    <footer className="c-font-color">
      { eventData.description && eventData.bucket && (
        <Markdown bucket={ eventData.bucket }>{ HelperService.parseMd(eventData.description) }</Markdown>
      ) }
    </footer>
  );
};
