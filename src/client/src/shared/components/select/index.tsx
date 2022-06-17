import React, { useEffect, useState } from 'react';
import SelectUnstyled, {
  SelectUnstyledProps,
  selectUnstyledClasses,
} from '@mui/base/SelectUnstyled';
import OptionUnstyled, { optionUnstyledClasses } from '@mui/base/OptionUnstyled';
import { PopperUnstyled } from '@mui/base';
import { styled } from '@mui/system';

import { Icon } from '@shared/components';
import { SelectListParams } from '@base/shared/models';

const ButtonRoot = React.forwardRef(function ButtonRoot(
  props: React.PropsWithChildren<{}>,
  ref: React.ForwardedRef<any>,
) {
  const { children, ...other } = props;

  return (
    <div className="btn" ref={ ref } { ...other }>
      { (children as any)[0] }

      <Icon
        className='icon-sel'
        name="menu-select"
      />
    </div>
  );
});

const StyledButton = styled(ButtonRoot)(
  ({ theme }) => ({
    minHeight: '16px',
    margin: '0 8px',
    display: 'flex',
    alignItems: 'center',
    fontFamily: 'var(--font-family-1)',
    fontWeight: 700,
    fontSize: '16px',
    lineHeight: '22px',
    boxSizing: 'border-box',
    color: 'var(--select-color)',
    '.icon-sel': {
      height: '16px !important',
      width: '16px !important',
    },
    transition: 'opacity .3s',
    [theme.breakpoints.up('sm')]: {
      minHeight: '24px',
      fontSize: '24px',
      lineHeight: '30px',
      '.icon-sel': {
        height: '24px !important',
        width: '24px !important',
      }
    },
    [theme.breakpoints.up('md')]: {
      minHeight: '32px',
      fontSize: '32px',
      lineHeight: '38px',
      '.icon-sel': {
        height: '32px !important',
        width: '32px !important',
      }
    },
    cursor: 'not-allowed',
    '&:not([aria-disabled="true"])': {
      cursor: 'pointer',
    },
    '&:hover': {
      opacity: '.8',
    },
    [`&.${ selectUnstyledClasses.expanded }`]: {
      '.icon-sel': {
        transform: 'rotate(180deg)',
      }
    }
  })
);

const StyledListbox = styled('ul')(
  () => ({
    margin: 0,
    padding: '4px',
    background: '#171C1C',
    border: '1px solid rgba(250, 250, 250, 0.1)',
    boxShadow: '0px 6px 7px rgba(7, 7, 7, 0.2)',
    borderRadius: '16px',
    fontFamily: 'var(--font-family-1)',
    fontSize: '16px',
    boxSizing: 'border-box',
    overflow: 'auto',
    outline: '0px',
  })
);

const StyledOption = styled(OptionUnstyled)(
  () => ({
    padding: '5px 16px',
    borderRadius: '12px',
    color: 'var(--select-item-text-color)',
    listStyle: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    transition: 'background-color .3s',
    cursor: 'not-allowed',
    '&:not([aria-disabled="true"])': {
      cursor: 'pointer',
    },
    '&:hover': {
      backgroundColor: 'var(--select-background-hover-color)',
    },
    [`&.${ optionUnstyledClasses.selected }`]: {
      color: 'var(--select-color)',
    },
    '.icon-le': {
      marginLeft: '14px',
    }
  })
);

const StyledPopper = styled(PopperUnstyled)`
  z-index: 1;
`;

function CustomSelect<TValue extends {}>(props: SelectUnstyledProps<TValue>) {
  const components: SelectUnstyledProps<TValue>['components'] = {
    Root: StyledButton,
    Listbox: StyledListbox,
    Popper: StyledPopper,
    ...props.components,
  };

  return <SelectUnstyled { ...props } components={ components } />;
}

export const Select = ({
  selectedValue,
  items,
  isLoaded,
  accessor,
  onSelected,
}: SelectListParams) => {
  const [selected, setSelected] = useState<number>(null);

  const handleChange = (id: number) => {
    setSelected(id);
    onSelected(id);
  };

  useEffect(() => {
    setSelected(selectedValue);
  }, [selectedValue]);

  useEffect(() => {
    if(accessor) {
      accessor.current = handleChange;
    }
  }, []);

  return (
    <div style={ { position: 'relative' } }>
      <CustomSelect
        value={ selected }
        onChange={ handleChange }
        disabled={ !isLoaded }
      >
        { items.map(item => (
          <StyledOption
            value={ item.value }
            key={ item.name }
            disabled={ !isLoaded }
          >
            { item.name }

            { item.value === selected &&
              <Icon className="icon-le" name="check-mark" size="14" />
            }
          </StyledOption>
        )) }
      </CustomSelect>
    </div>
  );
};

Select.defaultProps = {
  isLoaded: true
};
