import React from 'react';
import { Box, Tab, Tabs as Tbs, ThemeProvider } from '@mui/material';

import './Tabs.scss';
import { DropList, TabPanel } from '@shared/components';
import { TabsData } from '@shared/models/TabsData';
import { createTheme } from '@mui/material/styles';
import { DropListItem } from '@shared/models';

function Tabs(props: { tabsData: Array<TabsData>, dropListData: Array<DropListItem>, onDropListSelected: (value: any) => void; }) {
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
    // eslint-disable-next-line no-console
    console.log('onDropListSelected', value);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box className="c-tabs-wrap c-full-width">
        <div>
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
          </Tbs>
          <DropList className="c-tabs-drop-list" onSelected={onDropListSelected} items={props.dropListData} />
        </div>
        {!!tabsData?.length &&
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
