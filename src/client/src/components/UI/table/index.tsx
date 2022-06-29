import React from 'react';
import { styled } from '@mui/system';

import { ITableColumn } from '@models';

import { SkeletonLoader } from '../skeleton-loader';

const HeaderRoot = React.forwardRef(function HeaderRoot(
  props: {
    className?: string
    columns: ITableColumn<any>[]
    mobile: number
  },
  ref: React.ForwardedRef<any>,
) {
  const { className, columns, ...other } = props;

  return (
    <header className={ className } ref={ ref } { ...other }>
      <ul className="table-header-list">
        { columns && columns.map((column, ic) => (
          <li
            className="table-header-item"
            key={ ic }
            style={ { width: column.width, justifyContent: column.align } }
          >
            { !column.hideHeader && column.header }
          </li>
        )) }
      </ul>
    </header>
  );
});

const BodyRoot = React.forwardRef(function BodyRoot(
  props: {
    className?: string
    columns: ITableColumn<any>[]
    items: any[]
    emptyTitle?: string
    mobile: number
    loaded: boolean
  },
  ref: React.ForwardedRef<any>,
) {
  const { className, columns, items, emptyTitle, loaded, ...other } = props;

  return (
    <section className={ className } ref={ ref } { ...other }>
      <ul className="table-body-list">
        { items && items.length > 0 && loaded && (
          items.map((item, ii) => (
            <li className='table-body-item' key={ ii }>
              <ul className='table-body-item-content-list'>
                { columns.map((column, ic) => {
                  return (
                    <li
                      className='table-body-item-content-list-item'
                      key={ ic }
                      style={ { width: column.width, justifyContent: column.align } }
                    >
                      <p className="table-body-item-content-list-item-head">{ !column.hideHeader && column.header }</p>

                      { (column as any).render(item) }
                    </li>
                  );
                }) }
              </ul>
            </li>
          ))
        ) }

        { items && items.length === 0 && loaded && (
          <li className='table-body-empty c-user-select-none'>
            <p className="table-empty">{ emptyTitle ? emptyTitle : 'Nothing found' }</p>
          </li>
        ) }

        { !loaded && (
          <li className='table-body-item c-user-select-none'>
            <ul className='table-body-item-content-list'>
              { columns.map((column, ic) => {
                return (
                  <li
                    className='table-body-item-content-list-item'
                    key={ ic }
                    style={ { width: column.width } }
                  >
                    <SkeletonLoader
                      height="22px"
                      width='100%'
                    />
                  </li>
                );
              }) }
            </ul>
          </li>
        ) }
      </ul>
    </section>
  );
});

const Root = styled('section')(
  ({ theme }) => ({

  }),
);

const Header = styled(HeaderRoot)(
  ({ theme, mobile }) => ({
    color: 'var(--table-header-text-color)',
    fontFamily: 'var(--font-family-1)',
    fontSize: '14px',
    lineHeight: '19px',
    letterSpacing: '3px',
    fontWeight: 500,
    textTransform: 'uppercase',
    display: 'none',

    '.table-header-list': {
      margin: 0,
      padding: 0,
      display: 'flex',
      alignItems: 'flex-start',
      listStyle: 'none',
      gap: '26px'
    },

    '.table-header-item': {
      padding: '13px 0',
      display: 'flex',
    },

    [`@media (min-width: ${ mobile }px)`]: {
      display: 'block',
    }
  }),
);

const Body = styled(BodyRoot)(
  ({ theme, mobile }) => ({
    color: 'var(--table-body-text-color)',
    fontFamily: 'var(--font-family-1)',
    fontSize: '20px',
    lineHeight: '28px',
    fontWeight: 400,

    '.table-body-list': {
      margin: '0 -20px',
      padding: 0,
      listStyle: 'none',
    },

    '.table-body-item': {
      position: 'relative',
      padding: '26px 15px',
      borderRadius: '16px',
      transition: 'background-color .3s',

      '&::after': {
        position: 'absolute',
        bottom: 0,
        left: '20px',
        right: '20px',
        content: '""',
        borderBottom: '1px solid var(--table-border-color)',
      },

      '&:first-of-type': {
        '&::before': {
          position: 'absolute',
          top: 0,
          left: '20px',
          right: '20px',
          content: '""',
          borderBottom: '1px solid var(--table-border-color)',
        },
      },

      '&:not([disabled="true"])': {
        cursor: 'pointer',
      },

      '&:hover': {
        backgroundColor: 'var(--table-item-hover-color)',
      },
    },

    '.table-body-empty': {
      position: 'relative',
      padding: '26px 15px',
      borderRadius: '16px',
      transition: 'background-color .3s',

      '&::after': {
        position: 'absolute',
        bottom: 0,
        left: '20px',
        right: '20px',
        content: '""',
        borderBottom: '1px solid var(--table-border-color)',
      },

      '&:first-of-type': {
        '&::before': {
          position: 'absolute',
          top: 0,
          left: '20px',
          right: '20px',
          content: '""',
          borderBottom: '1px solid var(--table-border-color)',
        },
      },
    },

    '.table-body-item-content-list': {
      margin: 0,
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      listStyle: 'none',
    },

    '.table-body-item-content-list-item': {
      padding: '0',
      display: 'flex',
      justifyContent: 'space-between'
    },

    '.table-empty': {
      padding: '0 26px',
      color: 'var(--table-empty-list-text-color)',
      textAlign: 'center',
    },

    [`@media (max-width: ${ mobile - 1 }px)`]: {
      '.table-body-item-content-list-item': {
        width: 'auto !important',
        justifyContent: 'space-between !important',
      },
    },

    [`@media (min-width: ${ mobile }px)`]: {
      '.table-body-item-content-list': {
        flexDirection: 'row',
        gap: '26px',
      },

      '.table-body-item-content-list-item': {
        '.table-body-item-content-list-item-head': {
          display: 'none',
        }
      },
    }
  }),
);

interface ITable {
  columns: ITableColumn<any>[]
  items: any[] | []
  emptyTitle?: string
  mobile: number
  loaded?: boolean
}

export const Table = ({
  columns,
  items,
  emptyTitle,
  mobile,
  loaded
}: ITable) => {
  return (
    <Root>
      <Header
        columns={ columns }
        mobile={ mobile }
      />

      <Body
        columns={ columns }
        items={ items }
        emptyTitle={ emptyTitle }
        mobile={ mobile }
        loaded={ loaded }
      />
    </Root>
  );
};

Table.defaultProps = {
  loaded: true
};
