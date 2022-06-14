import * as React from 'react';
import { styled } from '@mui/system';
import { ITableColumn } from '@base/shared/models';

const HeaderRoot = React.forwardRef(function HeaderRoot(
  props: {
    className?: string,
    columns: ITableColumn<any>[]
  },
  ref: React.ForwardedRef<any>,
) {
  const { className, columns, ...other } = props;

  return (
    <header className={ className } ref={ ref } { ...other }>
      { columns && columns.map((column, ic) => (
        <section key={ `${ column.hash }${ ic }` } style={ { width: column.width } }>
          { !column.hideHeader && column.header }
        </section>
      )) }
    </header>
  );
});

const ItemRoot = React.forwardRef(function HeaderRoot(
  props: {
    className?: string,
    columns: ITableColumn<any>[]
    items: any[]
  },
  ref: React.ForwardedRef<any>,
) {
  const { className, columns, items, ...other } = props;

  return (
    <section className={ className } ref={ ref } { ...other }>
      { items && items.map((item, ii) => {
        return (
          <section key={ ii }>
            { columns.map((column, ic) => {
              return (
                <div key={ ic }>
                  <p>{ !column.hideHeader && column.header }</p>

                  <p>{ column.render(item) }</p>
                </div>
              );
            }) }
          </section>
        )
      }) }
    </section>
  );
});

const Root = styled('section')(
  ({ theme }) => `
  table {
    font-family: IBM Plex Sans, sans-serif;
    font-size: 0.875rem;
    border-collapse: collapse;
    width: 100%;
  }

  td,
  th {
    border: 1px solid ${theme.palette.mode === 'dark' ? 'red': 'red'};
    text-align: left;
    padding: 6px;
  }

  th {
    background-color: ${theme.palette.mode === 'dark' ? 'red': 'red'};
  }
  `,
);

const Header = styled(HeaderRoot)(
  ({ theme }) => `
  table {
    font-family: IBM Plex Sans, sans-serif;
    font-size: 0.875rem;
    border-collapse: collapse;
    width: 100%;
  }

  td,
  th {
    border: 1px solid ${theme.palette.mode === 'dark' ? 'red': 'red'};
    text-align: left;
    padding: 6px;
  }

  th {
    background-color: ${theme.palette.mode === 'dark' ? 'red' : 'red'};
  }
  `,
);

const Body = styled(ItemRoot)(
  ({ theme }) => `
  table {
    font-family: IBM Plex Sans, sans-serif;
    font-size: 0.875rem;
    border-collapse: collapse;
    width: 100%;
  }

  td,
  th {
    border: 1px solid red;
    text-align: left;
    padding: 6px;
  }

  th {
    background-color: blue;
  }
  `,
);

interface ITable {
  columns: ITableColumn<any>[]
  items: any[],
}

export const Table = ({
  columns,
  items
}: ITable) => {
  return (
    <Root>
      <Header columns={ columns } />

      <Body columns={ columns } items={ items }/>
    </Root>
  );
}
