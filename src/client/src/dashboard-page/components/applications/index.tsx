import React from 'react';
import { Box } from '@mui/material';
import { useNavigate } from'react-router-dom';

import { Table, Link } from '@shared/components';
import { ITableColumn, IApplication } from '@shared/models';
import { IProject } from '@base/dashboard-page/models';

import st from './applications.module.css';

type Props = {
  projects: IProject[]
  dataLoaded: boolean
}

export const Applications = ({
  projects,
  dataLoaded,
}: Props) => {
  let navigate = useNavigate();
  const columns: ITableColumn<IApplication>[] = [
    {
      header: 'Project Name',
      render: ({ projectName, linkTitle, status }) => (
        <Link
          style={ { color: 'var(--table-body-text-color)', opacity: status !== 'WHITELISTED' ? .5 : 1 } }
          underline="hover"
          onClick={ () => navigate(linkTitle) }>
            { projectName }
        </Link>
      ),
      width: '27%',
    },
    {
      header: 'Network',
      render: ({ projectNetwork, status }: IApplication) => (
        <>
          { projectNetwork?.icon && (
            <img
              src={ projectNetwork?.icon }
              style={ { opacity: status !== 'WHITELISTED' ? .5 : 1 } }
              alt=""
              width="22"
              height="22"
            />
          ) }
        </>
      ),
      width: '10%',
      align: 'center'
    },
    {
      header: 'Sale date',
      render: ({ projectStartAt, projectEndAt, status }: IApplication) => (
        <>
          { projectStartAt && <p style={ { opacity: status !== 'WHITELISTED' ? .5 : 1 } }>{ projectStartAt }</p> }

          { projectEndAt && <p style={ { opacity: status !== 'WHITELISTED' ? .5 : 1 } }>{ projectEndAt }</p> }
        </>
      ),
      width: '28%',
    },
    {
      header: 'Status',
      render: ({ status }: IApplication) => (
        <p className={ st[status]} style={ { opacity: status !== 'WHITELISTED' ? .5 : 1 } }>{ status }</p>
      ),
      width: '23%',
    },
    {
      header: 'Options',
      render: ({ linkTitle }) => (
        <Link
          underline="hover"
          onClick={ () => navigate(linkTitle) }>
            Details
        </Link>
      ),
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

  return (
    <>
      <Box
        component='p'
        className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700"
        mb={ 1.375 }
      >Your applications</Box>

      <Table
        mobile={ 1085 }
        columns={ columns }
        items={ projects }
        loaded={ dataLoaded }
        emptyTitle="You haven't participated in any projects"
      />
    </>
  );
};
