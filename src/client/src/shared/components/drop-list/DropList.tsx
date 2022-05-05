import * as React from 'react';
import { InputLabel, MenuItem, FormControl, Select, SelectChangeEvent, ThemeProvider } from '@mui/material';
import { createTheme } from '@mui/material/styles';

import { DropListItem, DropListParams } from '@shared/models';
import { Icon } from '@shared/components';

function DropList({ items, onSelected, placeholder }: DropListParams) {
  const theme = createTheme({
    components: {
      MuiFormControl: {

      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderColor: '#222222',

            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#222222',
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          outlined: {
            borderColor: '#222222',
          },
          select: {
            fontFamily: 'DM Sans, sans-serif',

            '.c-icon': {
              display: 'none',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            borderColor: '#000000',
          },
        },
      },
      MuiList: {
        styleOverrides: {
          root: {
            padding: '10px 0',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontFamily: 'DM Sans, sans-serif',
            padding: '10px 20px',

            '&:focus': {
              backgroundColor: '#ffffff',
            },

            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },

            '&.Mui-selected': {
              backgroundColor: '#ffffff',

              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
              },
            },
          },
        },
      },
    },
  });

  const [selected, setSelected] = React.useState('');

  const handleChange = (event: SelectChangeEvent) => {
    setSelected(event.target.value);
    onSelected(event.target.value);
  };

  return (
    <ThemeProvider theme={theme}>
      <FormControl sx={{ minWidth: 240 }} size="small">
        {placeholder && <InputLabel id={placeholder}>{placeholder}</InputLabel>}
        <Select
          style={{ borderRadius: 0 }}
          value={selected}
          label={placeholder}
          onChange={handleChange}
        >
          {
            items.map(({ name, value }: DropListItem, index) => (
              <MenuItem value={value} key={index}>
                <div className="c-flex-between c-flex-grow">
                  <span>{name}</span>
                  {value === selected &&
                    <Icon name="check-mark" />
                  }
                </div>
              </MenuItem>
            ))
          }
        </Select>
      </FormControl>
    </ThemeProvider>
  );
}

export default DropList;
