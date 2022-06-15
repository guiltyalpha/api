import React, { useRef, useEffect } from 'react';

import { DashboardService } from '@base/dashboard-page/services';
import { LoggerService } from '@core/services';

import { Table } from '@shared/components';
import { ITableColumn, IApplication } from '@shared/models';

import st from './applications.module.css';

export const Applications = () => {
  const componentMounted = useRef(true);

  const columns: ITableColumn<IApplication>[] = [
    {
      header: 'Project Name',
      render: ({ name }) => name,
      width: '27%',
    },
    {
      header: 'Network',
      render: ({ network }: IApplication) => (
        <>
          { network?.icon && <img src={ network?.icon } alt="" width="28" height="28" /> }
        </>
      ),
      width: '10%',
      align: 'center'
    },
    {
      header: 'Sale date',
      render: ({ saleDate }: IApplication) => saleDate,
      width: '28%',
    },
    {
      header: 'Status',
      render: ({ status }: IApplication) => status,
      width: '23%',
    },
    {
      header: 'Options',
      render: () => <button>Details</button>,
      hideHeader: true,
      width: '12%',
      align: 'flex-end'
    },
  ];

  const items: any[] = [
    {
      name: '[Project Name]',
      network: { networkName: '[Sample] Smith Journal 13', icon: 'https://cnlp-public-dev.s3.amazonaws.com/6wRzwjvsNp.png' },
      saleDate: 'Mar 12, 11:00 – 16:00 UTC',
      status: 'APPLIED'
    },
  ];

  const fetchData = async () => {
    try {
      const data = await DashboardService.getApplications();
      console.log(data);

    } catch (err) {
      LoggerService.error('Error during fetch data', err);
    }
  };

  useEffect(() => {
    fetchData();

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return (
    <>
      <p className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700">Your applications</p>

      <Table
        mobile={ 1085 }
        columns={ columns }
        items={ items }
        emptyTitle="You haven't participated in any projects"
      />
    </>
  );
};
