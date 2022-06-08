import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import classnames from 'classnames';
import { Box } from '@mui/material';

import { WhitelistForProject } from '@common/interfaces';
import { LoggerService } from '@core/services';
import { WhitelistingService } from '@whitelisting/services';
import { Loader } from '@shared/components';
import Task from '@whitelisting/components/social-task/Task';
import { TaskData, WhitelistData } from '@whitelisting/models';

import st from './whitelisting.module.css';

function Whitelisting() {
  const { projectLinkTitle } = useParams();

  const [whitelistData, setWhitelistData] = useState<WhitelistData>();
  const [socialTasks, setSocialTasks] = useState<Array<TaskData>>();

  const fetchData = () => {
    WhitelistingService.getSteps(projectLinkTitle)
      .then((data: WhitelistForProject) => {
        const list = WhitelistingService.restoreCompletedTask([...data.socialTasks]);

        setSocialTasks(list);
        delete data.socialTasks;
        setWhitelistData(data);
      })
      .catch((err: any) => {
        LoggerService.error('Error during switching network', err);
      });
  };

  const rememberCompletedTask = (list: Array<TaskData>) => {
    WhitelistingService.rememberCompletedTask([...list]);
  };

  const updateSocialTasks = (id: number) => {
    const updatedList = WhitelistingService.updateSocialTasks(id, [...socialTasks]);

    setSocialTasks(updatedList);
    return updatedList;
  };

  const onTaskCompleted = (id: number) => {
    const list = updateSocialTasks(id);

    rememberCompletedTask(list);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      { !whitelistData && <Loader /> }
      { whitelistData &&
        <div className={ classnames(st.wrap, 'c-wrap') }>
          <Box
            mt={7.5}
            component="h2"
            className="c-font-48-51 c-sm-font-36-42"
          >
            {whitelistData.projectName} whitelist
          </Box>
          <Box
            component="p"
            className="c-font-20-28"
          >
            {whitelistData.projectInfo}
          </Box>
          <Box
            mt={7.5}
            component="h4"
            className="c-font-32-42"
          >
            Basic information
          </Box>
          <Box
            component="p"
            className="c-font-16-22 c-text-gray"
          >
            {whitelistData.basicInfo}
          </Box>
          <Box
            mt={7.5}
            component="h4"
            className="c-font-32-42"
          >
            Social media
          </Box>
          <Box
            component="p"
            className="c-font-16-22 c-text-gray"
          >
            Please complete the social tasks below. They&#39;re provide increased chances of getting whitelisted.
          </Box>

          <Box mt={3}>
            {socialTasks.map((task) =>
              <Task key={task.id} task={task} onCompleted={onTaskCompleted} />,
            )}
          </Box>
        </div>
      }
    </>
  );
}

export default Whitelisting;
