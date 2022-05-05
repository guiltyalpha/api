import React from 'react';
import { Box, Tab, Tabs as Tbs, ThemeProvider } from '@mui/material';

import { TabPanel } from '@shared/components';
import { TabsData } from '@shared/models/TabsData';
import { createTheme } from '@mui/material/styles';
import DropList from '@shared/components/drop-list/DropList';

function Tabs(props: { tabsData: Array<TabsData> }) {
  const theme = createTheme({
    components: {
      MuiTabs: {
        styleOverrides: {
          root: {
            fontFamily: 'DM Sans, sans-serif',
          },
          flexContainer: {
            borderBottom: '1px solid #dddddd',
          },
          indicator: {
            backgroundColor: '#FF6633',
            boxShadow: '0 0 0 0 #FF6633',
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            fontFamily: 'DM Sans, sans-serif',
            textTransform: 'none',
            color: '#222222',
            padding: '20px 0',
            marginRight: '40px',
            minWidth: 'auto',

            '&.Mui-selected': {
              color: '#222222',
              borderBottom: 'none',
            },
          },
        },
      },
    },
  });

  const [value, setValue] = React.useState(0);

  const tabsData = [...props.tabsData];

  const handleChange = (_: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const onDropListSelected = (value: any) => {
    console.log(value);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ width: '100%' }}>
        <Tbs
          value={value}
          onChange={handleChange}
        >
          {tabsData?.length &&
            tabsData.map((data: TabsData, index) => (
              <Tab key={data.label}
                   label={data.label}
                   id={`simple-tabpanel-${index}`}
                   aria-labelledby={`simple-tab-${index}`}
              />
            ))
          }
          <div style={{ flexGrow: 1, display: 'flex', justifyContent: 'end', marginTop: '8px' }}>
            <DropList onSelected={onDropListSelected} items={[{ name: 'test1', value: 'test1' }, { name: 'test2', value: 'test2' }]} />
          </div>
        </Tbs>
        {tabsData?.length &&
          tabsData.map((data: TabsData, index) => (
            <TabPanel value={value} index={index} key={data.label}>
              {data.panel}
            </TabPanel>
          ))
        }
      </Box>
    </ThemeProvider>
  );
}

export default Tabs;
