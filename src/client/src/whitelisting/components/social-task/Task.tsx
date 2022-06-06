import React from 'react';
import { SocialTask } from '@common/interfaces';
import { Box } from '@mui/material';
import classnames from 'classnames';

import { Button, Icon, Link } from '@shared/components';

import st from './task.module.css';

function Task(props: {task: SocialTask, isCompleted?: boolean}) {
  const { socialMedia, taskTitle, taskDescription, actionTitle, actionLink }: SocialTask = props.task;

  return (
    <Box className={ classnames(st.container, 'c-flex-items-center') } pt={2} pb={2}>
      <Icon name={`st-${socialMedia}`} size="60" />
      <Box className="c-flex-grow" ml={2} mt={1}>
        <div className="c-font-16-22">{taskTitle}</div>
        <div className="c-font-16-22 c-text-gray">{taskDescription}</div>
      </Box>
      <Link
        href={ actionLink }
        target="_blank"
        rel="noreferrer"
        underline="none"
      >
        <Button type={ props.isCompleted ? 'green' : 'gray' } size="small" width="120">{actionTitle}</Button>
      </Link>
      <Box ml={1}>
        <Button type={ props.isCompleted ? 'green' : 'black' } size="small" width="120">
          <>
            { props.isCompleted && <Box><Icon name="green-check-mark" width="16" height="12" /></Box> }
            { !props.isCompleted && 'I did this' }
          </>
        </Button>
      </Box>
    </Box>
  );
}

export default Task;
