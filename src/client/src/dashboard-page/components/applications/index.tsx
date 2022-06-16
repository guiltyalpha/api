import React from 'react';
import { Box } from '@mui/material';
import { useNavigate } from'react-router-dom';
import { DateTime } from 'luxon';

import { Table, Link } from '@shared/components';
import { ITableColumn, IApplication, DropListItem, EApplicationStatuses } from '@shared/models';
import { IProject } from '@base/dashboard-page/models';

import st from './applications.module.css';
import classNames from 'classnames';

type Props = {
  projects: IProject[]
  dataLoaded: boolean
  listOfNetworks: DropListItem[]
}

export const Applications = ({
  projects,
  dataLoaded,
  listOfNetworks,
}: Props) => {
  let navigate = useNavigate();
  const columns: ITableColumn<IApplication>[] = [
    {
      header: 'Project Name',
      render: ({ projectName, linkTitle, status }) => (
        <Link
          style={ { color: 'var(--table-body-text-color)', opacity: status !== 'Whitelisted' ? .5 : 1 } }
          underline="hover"
          onClick={ () => navigate(linkTitle, { replace: true }) }>
            { projectName }
        </Link>
      ),
      width: '27%',
    },
    {
      header: 'Network',
      render: ({ projectNetwork, status }: IApplication) => {
        const network = listOfNetworks.find(network => network.name === projectNetwork);

        return (
          <>
            { network?.img && (
              <img
                src={ network?.img }
                style={ { opacity: status !== 'Whitelisted' ? .5 : 1 } }
                alt={ projectNetwork }
                width="28"
                height="28"
              />
            ) }
          </>
        )
      },
      width: '10%',
      align: 'center'
    },
    {
      header: 'Sale date',
      render: ({ projectStartAt, projectEndAt, status }: IApplication) => {
        let date;
        const daysDifference = Math.ceil(DateTime.fromISO(projectStartAt).toUTC().diff(DateTime.fromISO(projectEndAt).toUTC(), 'days').days)

        if(daysDifference === 0) {
          date = `${DateTime.fromISO(projectStartAt).toUTC().toFormat('MMM dd, HH:mm')} - ${DateTime.fromISO(projectEndAt).toUTC().toFormat('HH:mm')} UTC`;
        } else {
          date = `${DateTime.fromISO(projectStartAt).toUTC().toFormat('MMM dd, HH:mm')} - ${DateTime.fromISO(projectEndAt).toUTC().toFormat('MMM dd, HH:mm')} UTC`;;
        }

        return (
          <p style={ { opacity: status !== 'Whitelisted' ? .5 : 1 } }>
            { date }
          </p>
        )
      },
      width: '28%',
    },
    {
      header: 'Status',
      render: ({ status }: IApplication) => {

        return (
          <p className={ classNames(st[EApplicationStatuses[status]], 'c-font-13-28 c-fw-500') } style={ { opacity: status !== 'Whitelisted' ? .5 : 1 } }>{ status.toUpperCase() }</p>
        )
      },
      width: '23%',
    },
    {
      header: 'Options',
      render: ({ linkTitle }) => (
        <Link
          underline="hover"
          onClick={ () => navigate(linkTitle, { replace: true }) }>
            Details
        </Link>
      ),
      hideHeader: true,
      width: '12%',
      align: 'flex-end'
    },
  ];

  return (
    <>
      <Box
        component='p'
        className="c-font-color c-font-16-22 c-sm-font-24-30 c-md-font-32-38 c-fw-700 c-user-select-none"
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
