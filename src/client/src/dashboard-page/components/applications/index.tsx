import React from 'react';

import { Table } from '@shared/components';
import { ITableColumn, IApplication } from '@shared/models';

import st from './applications.module.css';

export const Applications = () => {
  const columns: ITableColumn<IApplication>[] = [
    {
      header: 'Project Name',
      hash: 'name',
      render: ({ name }) => name,
      width: '120px'
    },
    {
      header: 'Network',
      hash: 'network',
      render: ({ network }: IApplication) => network?.networkName,
    },
    {
      header: 'Options',
      hash: 'options',
      render: () => <button>Ok</button>,
      hideHeader: true
    },
  ];

  const items = [
    { name: 'Test', network: { networkName: '[Sample] Smith Journal 13', icon: '' } },
    { name: 'Test', network: { networkName: '[Sample] Smith Journal 13', icon: '' } },
    { name: 'Test', network: { networkName: '[Sample] Smith Journal 13', icon: '' } },
  ];

  return (
    <>
      <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700">Your applications</p>

      <Table
        columns={ columns }
        items={ items }
      />
    </>
  );
};
